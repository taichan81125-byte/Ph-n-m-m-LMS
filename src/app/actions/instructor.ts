"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma, type ActivityType, type CourseStatus, type Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { actionUser, assertManageCourse, canManageCourse, isStaff, PermissionError } from "@/lib/permissions";
import { recomputeModuleProgress } from "@/lib/progress";
import { configSchemas, REVIEW_TYPES, rubricSchema, type Rubric } from "@/lib/activity-schemas";
import { ACTIVITY_CONFIG_TEMPLATES } from "@/lib/activity-templates";
import { generateJoinCode, slugify } from "@/lib/utils";
import type { ActionResult } from "./learn";

function errOf(err: unknown): { ok: false; error: string } {
  if (err instanceof PermissionError) return { ok: false, error: err.message };
  if (err instanceof z.ZodError) {
    const issue = err.issues[0];
    const path = issue?.path?.length ? ` (${issue.path.join(".")})` : "";
    return { ok: false, error: `${issue?.message ?? "Dữ liệu không hợp lệ."}${path}` };
  }
  return { ok: false, error: "Có lỗi xảy ra, vui lòng thử lại." };
}

export async function giveFeedbackAction(input: {
  submissionId: string;
  decision: "GRADED" | "RETURNED";
  score?: number | null;
  rubricResult?: Record<string, number> | null;
  comment: string;
}): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (!isStaff(user)) throw new PermissionError();

    const sub = await prisma.submission.findUnique({
      where: { id: input.submissionId },
      include: { activity: { include: { module: { include: { course: true } } } } },
    });
    if (!sub) return { ok: false, error: "Không tìm thấy bài nộp." };
    if (!canManageCourse(user, sub.activity.module.course)) throw new PermissionError();

    const parsed = z
      .object({
        decision: z.enum(["GRADED", "RETURNED"]),
        score: z.number().int().min(0).max(1000).nullable().optional(),
        rubricResult: z.record(z.number().int().min(0).max(100)).nullable().optional(),
        comment: z.string().trim().max(4000).default(""),
      })
      .parse(input);

    let computedScore = parsed.score ?? null;
    const rubric = (sub.activity.rubric as Rubric | null) ?? null;
    if (rubric && parsed.rubricResult) {
      let total = 0;
      for (const r of rubric) {
        const v = parsed.rubricResult[r.id] ?? 0;
        if (v < 0 || v > r.maxPoints) {
          return { ok: false, error: `Điểm tiêu chí “${r.title}” phải nằm trong 0–${r.maxPoints}.` };
        }
        total += v;
      }
      computedScore = total;
    }

    await prisma.feedback.create({
      data: {
        submissionId: sub.id,
        reviewerId: user.id,
        score: computedScore,
        rubricResult: (parsed.rubricResult ?? undefined) as Prisma.InputJsonValue | undefined,
        comment: parsed.comment,
        decision: parsed.decision,
      },
    });
    await prisma.submission.update({ where: { id: sub.id }, data: { status: parsed.decision } });
    await recomputeModuleProgress(sub.userId, sub.activity.moduleId);

    await prisma.notification.create({
      data: {
        userId: sub.userId,
        title:
          parsed.decision === "RETURNED"
            ? `Bài “${sub.activity.title}” cần chỉnh sửa`
            : `Đã có phản hồi cho “${sub.activity.title}”`,
        body: parsed.comment ? parsed.comment.slice(0, 180) : "Giảng viên đã gửi nhận xét cho bài nộp của bạn.",
        link: `/learn/submissions/${sub.id}`,
      },
    });

    revalidatePath(`/instructor/submissions/${sub.id}`);
    revalidatePath("/instructor/submissions");
    revalidatePath(`/learn/submissions/${sub.id}`);
    return { ok: true, message: parsed.decision === "RETURNED" ? "Đã trả bài và gửi thông báo." : "Đã lưu điểm và phản hồi." };
  } catch (err) {
    return errOf(err);
  }
}

export async function createCourseAction(input: {
  title: string;
  subtitle?: string;
  slug?: string;
  description: string;
  audience: string;
  estimatedDuration: string;
  coverColor?: string;
  objectivesText?: string;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    if (!isStaff(user)) throw new PermissionError();

    const parsed = z
      .object({
        title: z.string().trim().min(3, "Tên khóa học tối thiểu 3 ký tự.").max(180),
        subtitle: z.string().trim().max(180).optional(),
        slug: z.string().trim().max(90).optional(),
        description: z.string().trim().min(10, "Mô tả tối thiểu 10 ký tự.").max(2000),
        audience: z.string().trim().min(2).max(200),
        estimatedDuration: z.string().trim().min(2).max(80),
        coverColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#0f766e"),
        objectivesText: z.string().max(2000).optional(),
      })
      .parse(input);

    let slug = slugify(parsed.slug || parsed.title) || `khoa-hoc-${Date.now()}`;
    if (await prisma.course.findUnique({ where: { slug } })) {
      slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }
    let joinCode = generateJoinCode(6);
    while (await prisma.course.findUnique({ where: { joinCode } })) joinCode = generateJoinCode(6);

    const objectives = (parsed.objectivesText ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const course = await prisma.course.create({
      data: {
        title: parsed.title,
        subtitle: parsed.subtitle || null,
        slug,
        description: parsed.description,
        audience: parsed.audience,
        estimatedDuration: parsed.estimatedDuration,
        coverColor: user.role === "ADMIN" ? parsed.coverColor : "#0f766e",
        objectives,
        status: "DRAFT",
        joinCode,
        ownerId: user.id,
      },
    });
    revalidatePath("/instructor/courses");
    revalidatePath("/courses");
    return { ok: true, data: { id: course.id }, message: "Đã tạo khóa học mới." };
  } catch (err) {
    return errOf(err);
  }
}

export async function updateCourseAction(
  courseId: string,
  input: {
    title: string;
    subtitle?: string;
    description: string;
    audience: string;
    estimatedDuration: string;
    coverColor: string;
    status: CourseStatus;
    objectivesText: string;
  },
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, courseId);
    const parsed = z
      .object({
        title: z.string().trim().min(3).max(180),
        subtitle: z.string().trim().max(180).optional(),
        description: z.string().trim().min(5).max(2000),
        audience: z.string().trim().min(2).max(200),
        estimatedDuration: z.string().trim().min(2).max(80),
        coverColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
        objectivesText: z.string().max(2000),
      })
      .parse(input);

    const objectives = parsed.objectivesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    await prisma.course.update({
      where: { id: courseId },
      data: {
        title: parsed.title,
        subtitle: parsed.subtitle || null,
        description: parsed.description,
        audience: parsed.audience,
        estimatedDuration: parsed.estimatedDuration,
        ...(user.role === "ADMIN" ? { coverColor: parsed.coverColor } : {}),
        status: parsed.status,
        objectives,
      },
    });
    revalidatePath(`/instructor/courses/${courseId}`);
    revalidatePath("/instructor/courses");
    revalidatePath("/courses");
    return { ok: true, message: "Đã cập nhật khóa học." };
  } catch (err) {
    return errOf(err);
  }
}

export async function regenerateJoinCodeAction(courseId: string): Promise<ActionResult<{ joinCode: string }>> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, courseId);
    let joinCode = generateJoinCode(6);
    while (await prisma.course.findUnique({ where: { joinCode } })) joinCode = generateJoinCode(6);
    await prisma.course.update({ where: { id: courseId }, data: { joinCode } });
    revalidatePath(`/instructor/courses/${courseId}`);
    return { ok: true, data: { joinCode }, message: `Mã lớp mới: ${joinCode}` };
  } catch (err) {
    return errOf(err);
  }
}

export async function enrollStudentByEmailAction(courseId: string, email: string, name?: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, courseId);
    const cleanEmail = z.string().trim().toLowerCase().email("Email không hợp lệ.").parse(email);
    let student = await prisma.user.findUnique({ where: { email: cleanEmail } });
    let tempMsg = "";
    if (!student) {
      const tempPw = "Hocvien@123";
      const hash = await bcrypt.hash(tempPw, 10);
      student = await prisma.user.create({
        data: {
          email: cleanEmail,
          name: (name ?? "").trim() || cleanEmail.split("@")[0],
          passwordHash: hash,
          role: "STUDENT",
          isActive: true,
        },
      });
      tempMsg = ` (Đã tạo tài khoản mới với mật khẩu tạm: ${tempPw})`;
    }
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId } },
      create: { userId: student.id, courseId, status: "ACTIVE" },
      update: { status: "ACTIVE" },
    });
    revalidatePath(`/instructor/courses/${courseId}`);
    return { ok: true, message: `Đã ghi danh ${student.email}.${tempMsg}` };
  } catch (err) {
    return errOf(err);
  }
}

export async function withdrawEnrollmentAction(enrollmentId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const enr = await prisma.enrollment.findUnique({ where: { id: enrollmentId }, select: { courseId: true } });
    if (!enr) return { ok: false, error: "Không tìm thấy ghi danh." };
    await assertManageCourse(user, enr.courseId);
    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { status: "WITHDRAWN" } });
    revalidatePath(`/instructor/courses/${enr.courseId}`);
    return { ok: true, message: "Đã hủy ghi danh sinh viên." };
  } catch (err) {
    return errOf(err);
  }
}

export async function createModuleAction(courseId: string, title: string, summary: string): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, courseId);
    const parsed = z.object({ title: z.string().trim().min(2).max(200), summary: z.string().trim().max(500).default("") }).parse({ title, summary });
    const last = await prisma.module.findFirst({ where: { courseId }, orderBy: { order: "desc" }, select: { order: true } });
    const isAdmin = user.role === "ADMIN";
    const mod = await prisma.module.create({
      data: {
        courseId,
        order: (last?.order ?? 0) + 1,
        title: parsed.title,
        summary: parsed.summary,
        isPublished: isAdmin,
        approvalStatus: isAdmin ? "APPROVED" : "PENDING_REVIEW",
      },
    });
    if (!isAdmin) {
      const admins = await prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
      if (admins.length) {
        await prisma.notification.createMany({
          data: admins.map((a) => ({
            userId: a.id,
            title: `Module mới chờ duyệt: ${parsed.title}`,
            body: `Giảng viên ${user.name} vừa gửi module mới cần phê duyệt trước khi xuất bản cho sinh viên.`,
            link: "/admin/approvals",
          })),
        });
      }
    }
    revalidatePath(`/instructor/courses/${courseId}`);
    revalidatePath("/admin/approvals");
    return {
      ok: true,
      data: { id: mod.id },
      message: isAdmin ? "Đã thêm và xuất bản module mới." : "Đã tạo module và gửi sang Quản trị viên chờ duyệt.",
    };
  } catch (err) {
    return errOf(err);
  }
}

export async function createModuleFromWordAction(
  courseId: string,
  input: {
    title: string;
    summary: string;
    durationLabel: string;
    estimatedMinutes: number;
    objectivesText: string;
    readingTitle: string;
    readingContent: string;
    deliverables: string;
    criteriaText: string;
    supportNotes: string;
    instructorNotes: string;
    activities: Array<{
      title: string;
      type: ActivityType;
      category: "CORE" | "REVIEW";
      required: boolean;
      estimatedMinutes: number;
      instructions: string;
      dueAt?: string | null;
      config: unknown;
    }>;
  },
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, courseId);
    const title = z.string().trim().min(2, "Tên module tối thiểu 2 ký tự.").max(200).parse(input.title);
    const last = await prisma.module.findFirst({ where: { courseId }, orderBy: { order: "desc" }, select: { order: true } });
    const isAdmin = user.role === "ADMIN";

    const mod = await prisma.module.create({
      data: {
        courseId,
        order: (last?.order ?? 0) + 1,
        title,
        summary: input.summary.slice(0, 1000),
        durationLabel: input.durationLabel.slice(0, 80) || "45–60 phút",
        estimatedMinutes: Math.max(10, Math.min(300, Number(input.estimatedMinutes) || 60)),
        objectives: input.objectivesText.split("\n").map((s) => s.trim()).filter(Boolean),
        readingTitle: input.readingTitle.slice(0, 250) || "Tài liệu đọc",
        readingContent: input.readingContent.slice(0, 30000),
        deliverables: input.deliverables.slice(0, 1000),
        completionCriteria: input.criteriaText.split("\n").map((s) => s.trim()).filter(Boolean),
        supportNotes: input.supportNotes.slice(0, 3000),
        instructorNotes: input.instructorNotes.slice(0, 3000),
        discussionEnabled: true,
        isPublished: isAdmin,
        approvalStatus: isAdmin ? "APPROVED" : "PENDING_REVIEW",
      },
    });

    for (let i = 0; i < input.activities.length; i++) {
      const a = input.activities[i];
      const validCfg = configSchemas[a.type].parse(a.config);
      await prisma.activity.create({
        data: {
          moduleId: mod.id,
          order: i + 1,
          title: a.title.trim().slice(0, 200) || `Hoạt động ${i + 1}`,
          type: a.type,
          category: a.category,
          required: a.required,
          estimatedMinutes: a.estimatedMinutes || 15,
          instructions: a.instructions.slice(0, 8000),
          dueAt: a.dueAt ? new Date(a.dueAt) : null,
          config: validCfg as Prisma.InputJsonValue,
          isPublished: true,
        },
      });
    }

    if (!isAdmin) {
      const admins = await prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
      if (admins.length) {
        await prisma.notification.createMany({
          data: admins.map((a) => ({
            userId: a.id,
            title: `Module từ Word chờ duyệt: ${title}`,
            body: `Giảng viên ${user.name} đã tải lên bài giảng Word (${input.activities.length} hoạt động đề xuất) và gửi chờ phê duyệt.`,
            link: "/admin/approvals",
          })),
        });
      }
    }

    revalidatePath(`/instructor/courses/${courseId}`);
    revalidatePath("/instructor");
    revalidatePath("/admin/approvals");
    return {
      ok: true,
      data: { id: mod.id },
      message: isAdmin
        ? `Đã tạo và xuất bản module “${title}” cùng ${input.activities.length} hoạt động.`
        : `Đã tạo module “${title}” cùng ${input.activities.length} hoạt động và gửi Quản trị viên chờ duyệt!`,
    };
  } catch (err) {
    return errOf(err);
  }
}

export async function submitModuleForApprovalAction(moduleId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({ where: { id: moduleId }, select: { id: true, courseId: true, title: true } });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };
    await assertManageCourse(user, mod.courseId);

    await prisma.module.update({
      where: { id: moduleId },
      data: { approvalStatus: "PENDING_REVIEW", isPublished: false, reviewNote: "" },
    });
    const admins = await prisma.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
    if (admins.length) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          userId: a.id,
          title: `Module gửi duyệt lại: ${mod.title}`,
          body: `Giảng viên ${user.name} đã cập nhật và gửi lại module chờ phê duyệt.`,
          link: "/admin/approvals",
        })),
      });
    }
    revalidatePath(`/instructor/modules/${moduleId}`);
    revalidatePath(`/instructor/courses/${mod.courseId}`);
    revalidatePath("/admin/approvals");
    return { ok: true, message: "Đã gửi module lên Quản trị viên chờ duyệt." };
  } catch (err) {
    return errOf(err);
  }
}

export async function createFileAssignmentAction(input: {
  moduleId: string;
  title: string;
  instructions: string;
  prompt: string;
  dueAt: string;
  maxScore: number | null;
  required: boolean;
  maxFiles: number;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({ where: { id: input.moduleId }, select: { id: true, courseId: true, order: true } });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };
    await assertManageCourse(user, mod.courseId);

    const parsed = z
      .object({
        title: z.string().trim().min(3, "Tiêu đề bài tập tối thiểu 3 ký tự.").max(200),
        instructions: z.string().trim().min(5, "Hãy nhập yêu cầu/hướng dẫn bài tập.").max(8000),
        prompt: z.string().trim().max(3000).default(""),
        dueAt: z.string().optional().default(""),
        maxScore: z.number().int().min(1).max(1000).nullable().optional(),
        required: z.boolean().default(true),
        maxFiles: z.number().int().min(1).max(5).default(3),
      })
      .parse(input);

    const last = await prisma.activity.findFirst({ where: { moduleId: mod.id }, orderBy: { order: "desc" }, select: { order: true } });
    const act = await prisma.activity.create({
      data: {
        moduleId: mod.id,
        order: (last?.order ?? 0) + 1,
        title: parsed.title,
        type: "ASSIGNMENT",
        category: "CORE",
        required: parsed.required,
        maxScore: parsed.maxScore ?? 10,
        dueAt: parsed.dueAt ? new Date(parsed.dueAt) : null,
        estimatedMinutes: 30,
        instructions: parsed.instructions,
        config: {
          prompt: parsed.prompt || parsed.instructions,
          requireFile: true,
          maxFiles: parsed.maxFiles,
          allowedNote: "Hỗ trợ PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), CSV, ảnh (PNG/JPG), ZIP – tối đa 10 MB/tệp.",
        },
        isPublished: true,
      },
    });

    // Gửi thông báo cho sinh viên đang ghi danh khóa học
    const enrolled = await prisma.enrollment.findMany({
      where: { courseId: mod.courseId, status: { not: "WITHDRAWN" } },
      select: { userId: true },
    });
    if (enrolled.length) {
      await prisma.notification.createMany({
        data: enrolled.map((e) => ({
          userId: e.userId,
          title: `Bài tập mới (Module ${mod.order}): ${parsed.title}`,
          body: parsed.dueAt ? `Hạn nộp: ${new Date(parsed.dueAt).toLocaleString("vi-VN")}` : "Giảng viên vừa giao bài tập nộp tệp mới.",
          link: `/learn/activity/${act.id}`,
        })),
      });
    }

    revalidatePath("/instructor/assignments");
    revalidatePath(`/instructor/modules/${mod.id}`);
    return { ok: true, data: { id: act.id }, message: `Đã giao bài tập “${parsed.title}” và gửi thông báo tới sinh viên.` };
  } catch (err) {
    return errOf(err);
  }
}

/* ======================= LỊCH HỌC GOOGLE MEET ======================= */

export async function createLiveSessionAction(input: {
  courseId: string;
  title: string;
  description: string;
  meetUrl: string;
  startsAt: string;
  durationMinutes: number;
}): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    await assertManageCourse(user, input.courseId);

    const parsed = z
      .object({
        title: z.string().trim().min(3, "Tiêu đề buổi học tối thiểu 3 ký tự.").max(200),
        description: z.string().trim().max(1500).default(""),
        meetUrl: z
          .string()
          .trim()
          .url("Đường dẫn Google Meet không hợp lệ.")
          .refine((u) => u.startsWith("https://"), { message: "Đường dẫn phải bắt đầu bằng https://" }),
        startsAt: z.string().min(1, "Vui lòng chọn thời gian bắt đầu."),
        durationMinutes: z.number().int().min(15).max(300).default(60),
      })
      .parse(input);

    const course = await prisma.course.findUnique({ where: { id: input.courseId }, select: { slug: true, title: true } });
    if (!course) return { ok: false, error: "Không tìm thấy khóa học." };

    const startDate = new Date(parsed.startsAt);
    if (Number.isNaN(startDate.getTime())) return { ok: false, error: "Thời gian không hợp lệ." };

    const session = await prisma.liveSession.create({
      data: {
        courseId: input.courseId,
        createdById: user.id,
        title: parsed.title,
        description: parsed.description,
        meetUrl: parsed.meetUrl,
        startsAt: startDate,
        durationMinutes: parsed.durationMinutes,
      },
    });

    const enrolled = await prisma.enrollment.findMany({
      where: { courseId: input.courseId, status: { not: "WITHDRAWN" } },
      select: { userId: true },
    });
    if (enrolled.length) {
      const timeLabel = new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(startDate);
      await prisma.notification.createMany({
        data: enrolled.map((e) => ({
          userId: e.userId,
          title: `Lịch học Google Meet: ${parsed.title}`,
          body: `Bắt đầu lúc ${timeLabel} (${parsed.durationMinutes} phút) · Khóa ${course.title}. Nhấn để xem và tham gia.`,
          link: `/learn/course/${course.slug}`,
        })),
      });
    }

    revalidatePath("/instructor/meetings");
    revalidatePath(`/learn/course/${course.slug}`);
    revalidatePath("/learn");
    return {
      ok: true,
      data: { id: session.id },
      message: `Đã tạo lịch học Google Meet và gửi thông báo tới ${enrolled.length} sinh viên.`,
    };
  } catch (err) {
    return errOf(err);
  }
}

export async function deleteLiveSessionAction(sessionId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const s = await prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: { course: { select: { id: true, slug: true } } },
    });
    if (!s) return { ok: false, error: "Không tìm thấy lịch học." };
    await assertManageCourse(user, s.course.id);
    await prisma.liveSession.delete({ where: { id: sessionId } });
    revalidatePath("/instructor/meetings");
    revalidatePath(`/learn/course/${s.course.slug}`);
    revalidatePath("/learn");
    return { ok: true, message: "Đã xóa lịch học Google Meet." };
  } catch (err) {
    return errOf(err);
  }
}

export async function moveModuleOrderAction(moduleId: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({ where: { id: moduleId }, select: { id: true, courseId: true, order: true } });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };
    await assertManageCourse(user, mod.courseId);

    const siblings = await prisma.module.findMany({
      where: { courseId: mod.courseId },
      orderBy: { order: "asc" },
      select: { id: true, order: true },
    });
    const idx = siblings.findIndex((s) => s.id === mod.id);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= siblings.length) return { ok: true };

    const other = siblings[targetIdx];
    await prisma.$transaction([
      prisma.module.update({ where: { id: mod.id }, data: { order: -999 } }),
      prisma.module.update({ where: { id: other.id }, data: { order: mod.order } }),
      prisma.module.update({ where: { id: mod.id }, data: { order: other.order } }),
    ]);
    revalidatePath(`/instructor/courses/${mod.courseId}`);
    return { ok: true };
  } catch (err) {
    return errOf(err);
  }
}

export async function updateModuleAction(
  moduleId: string,
  input: {
    title: string;
    summary: string;
    objectivesText: string;
    format: string;
    durationLabel: string;
    estimatedMinutes: number;
    readingTitle: string;
    readingContent: string;
    caseContent: string;
    deliverables: string;
    criteriaText: string;
    supportNotes: string;
    lmsNotes: string;
    instructorNotes: string;
    scopeNote: string;
    discussionEnabled: boolean;
    isPublished: boolean;
  },
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({ where: { id: moduleId }, select: { courseId: true } });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };
    await assertManageCourse(user, mod.courseId);

    const parsed = z
      .object({
        title: z.string().trim().min(2).max(200),
        summary: z.string().max(1000),
        objectivesText: z.string().max(3000),
        format: z.string().max(300),
        durationLabel: z.string().max(80),
        estimatedMinutes: z.number().int().min(5).max(600),
        readingTitle: z.string().max(250),
        readingContent: z.string().max(30000),
        caseContent: z.string().max(15000),
        deliverables: z.string().max(1000),
        criteriaText: z.string().max(3000),
        supportNotes: z.string().max(3000),
        lmsNotes: z.string().max(3000),
        instructorNotes: z.string().max(3000),
        scopeNote: z.string().max(3000),
        discussionEnabled: z.boolean(),
        isPublished: z.boolean(),
      })
      .parse(input);

    await prisma.module.update({
      where: { id: moduleId },
      data: {
        title: parsed.title,
        summary: parsed.summary,
        objectives: parsed.objectivesText.split("\n").map((s) => s.trim()).filter(Boolean),
        format: parsed.format,
        durationLabel: parsed.durationLabel,
        estimatedMinutes: parsed.estimatedMinutes,
        readingTitle: parsed.readingTitle,
        readingContent: parsed.readingContent,
        caseContent: parsed.caseContent,
        deliverables: parsed.deliverables,
        completionCriteria: parsed.criteriaText.split("\n").map((s) => s.trim()).filter(Boolean),
        supportNotes: parsed.supportNotes,
        lmsNotes: parsed.lmsNotes,
        instructorNotes: parsed.instructorNotes,
        scopeNote: parsed.scopeNote,
        discussionEnabled: parsed.discussionEnabled,
        isPublished: parsed.isPublished,
      },
    });
    revalidatePath(`/instructor/modules/${moduleId}`);
    revalidatePath(`/instructor/courses/${mod.courseId}`);
    return { ok: true, message: "Đã lưu nội dung module." };
  } catch (err) {
    return errOf(err);
  }
}

export async function createActivityAction(moduleId: string, title: string, type: ActivityType): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({ where: { id: moduleId }, select: { courseId: true } });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };
    await assertManageCourse(user, mod.courseId);

    const cleanTitle = z.string().trim().min(2).max(200).parse(title);
    const last = await prisma.activity.findFirst({ where: { moduleId }, orderBy: { order: "desc" }, select: { order: true } });
    const isReview = REVIEW_TYPES.includes(type);
    const act = await prisma.activity.create({
      data: {
        moduleId,
        order: (last?.order ?? 0) + 1,
        title: cleanTitle,
        type,
        category: isReview ? "REVIEW" : "CORE",
        required: !isReview,
        config: ACTIVITY_CONFIG_TEMPLATES[type] as Prisma.InputJsonValue,
        isPublished: true,
      },
    });
    revalidatePath(`/instructor/modules/${moduleId}`);
    return { ok: true, data: { id: act.id }, message: "Đã thêm hoạt động mới." };
  } catch (err) {
    return errOf(err);
  }
}

export async function updateActivityAction(
  activityId: string,
  input: {
    title: string;
    category: "CORE" | "REVIEW";
    instructions: string;
    required: boolean;
    isPublished: boolean;
    estimatedMinutes: number | null;
    maxScore: number | null;
    dueAt: string | null;
    configJson: string;
    rubricJson: string;
  },
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const act = await prisma.activity.findUnique({ where: { id: activityId }, include: { module: { select: { courseId: true } } } });
    if (!act) return { ok: false, error: "Không tìm thấy hoạt động." };
    await assertManageCourse(user, act.module.courseId);

    let parsedConfig: unknown;
    try {
      parsedConfig = JSON.parse(input.configJson);
    } catch {
      return { ok: false, error: "Cấu hình JSON không đúng cú pháp." };
    }
    const validConfig = configSchemas[act.type].parse(parsedConfig);

    let validRubric: Rubric | null = null;
    if (input.rubricJson.trim()) {
      let rawRubric: unknown;
      try {
        rawRubric = JSON.parse(input.rubricJson);
      } catch {
        return { ok: false, error: "Rubric JSON không đúng cú pháp." };
      }
      validRubric = rubricSchema.parse(rawRubric);
    }

    await prisma.activity.update({
      where: { id: activityId },
      data: {
        title: z.string().trim().min(2).max(200).parse(input.title),
        category: input.category,
        instructions: input.instructions.slice(0, 10000),
        required: input.required,
        isPublished: input.isPublished,
        estimatedMinutes: input.estimatedMinutes,
        maxScore: input.maxScore,
        dueAt: input.dueAt ? new Date(input.dueAt) : null,
        config: validConfig as Prisma.InputJsonValue,
        rubric: validRubric ? (validRubric as Prisma.InputJsonValue) : Prisma.JsonNull,
      },
    });
    revalidatePath(`/instructor/activities/${activityId}`);
    revalidatePath(`/instructor/modules/${act.moduleId}`);
    revalidatePath(`/learn/activity/${activityId}`);
    return { ok: true, message: "Đã lưu cấu hình hoạt động." };
  } catch (err) {
    return errOf(err);
  }
}

export async function deleteOrHideActivityAction(activityId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const act = await prisma.activity.findUnique({
      where: { id: activityId },
      include: { module: { select: { courseId: true } }, _count: { select: { submissions: true } } },
    });
    if (!act) return { ok: false, error: "Không tìm thấy hoạt động." };
    await assertManageCourse(user, act.module.courseId);

    if (act._count.submissions > 0) {
      await prisma.activity.update({ where: { id: activityId }, data: { isPublished: false } });
      revalidatePath(`/instructor/modules/${act.moduleId}`);
      return { ok: true, message: "Hoạt động đã có bài nộp nên đã được chuyển sang trạng thái Ẩn thay vì xóa." };
    }
    await prisma.activity.delete({ where: { id: activityId } });
    revalidatePath(`/instructor/modules/${act.moduleId}`);
    return { ok: true, message: "Đã xóa hoạt động." };
  } catch (err) {
    return errOf(err);
  }
}

/* ======================= QUẢN TRỊ (ADMIN) ======================= */

export async function adminCreateUserAction(input: { name: string; email: string; password: string; role: Role }): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (user.role !== "ADMIN") throw new PermissionError();
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(100),
        email: z.string().trim().toLowerCase().email().max(200),
        password: z.string().min(6).max(100),
        role: z.enum(["STUDENT", "INSTRUCTOR", "ADMIN"]),
      })
      .parse(input);
    if (await prisma.user.findUnique({ where: { email: parsed.email } })) {
      return { ok: false, error: "Email đã tồn tại." };
    }
    const passwordHash = await bcrypt.hash(parsed.password, 10);
    await prisma.user.create({ data: { name: parsed.name, email: parsed.email, passwordHash, role: parsed.role, isActive: true } });
    revalidatePath("/instructor/users");
    return { ok: true, message: `Đã tạo tài khoản ${parsed.email}.` };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminToggleUserActiveAction(userId: string, isActive: boolean): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (user.role !== "ADMIN") throw new PermissionError();
    if (userId === user.id) return { ok: false, error: "Không thể tự khóa tài khoản của chính mình." };
    await prisma.user.update({ where: { id: userId }, data: { isActive } });
    revalidatePath("/instructor/users");
    return { ok: true };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminResolveDataRequestAction(requestId: string, deleteUser: boolean): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (user.role !== "ADMIN") throw new PermissionError();
    const req = await prisma.dataRequest.findUnique({ where: { id: requestId } });
    if (!req) return { ok: false, error: "Không tìm thấy yêu cầu." };
    if (deleteUser) {
      if (req.userId === user.id) return { ok: false, error: "Không thể tự xóa tài khoản quản trị đang dùng." };
      await prisma.user.delete({ where: { id: req.userId } });
    } else {
      await prisma.dataRequest.update({ where: { id: requestId }, data: { status: "DONE" } });
    }
    revalidatePath("/instructor/users");
    return { ok: true, message: deleteUser ? "Đã xóa tài khoản và dữ liệu người dùng." : "Đã đánh dấu hoàn tất yêu cầu." };
  } catch (err) {
    return errOf(err);
  }
}
