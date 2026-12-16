"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma, type Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { actionUser, PermissionError } from "@/lib/permissions";
import { generateJoinCode } from "@/lib/utils";
import type { ActionResult } from "./learn";

function errOf(err: unknown): { ok: false; error: string } {
  if (err instanceof PermissionError) return { ok: false, error: err.message };
  if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  return { ok: false, error: "Có lỗi xảy ra, vui lòng thử lại." };
}

async function requireAdminAction() {
  const user = await actionUser();
  if (user.role !== "ADMIN") throw new PermissionError("Chỉ Quản trị viên hệ thống mới có quyền thực hiện thao tác này.");
  return user;
}

export async function reviewModuleAction(
  moduleId: string,
  decision: "APPROVED" | "REJECTED",
  reviewNote: string,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const mod = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: { select: { id: true, slug: true, title: true, ownerId: true } } },
    });
    if (!mod) return { ok: false, error: "Không tìm thấy module." };

    const note = z.string().trim().max(1500).parse(reviewNote);
    if (decision === "REJECTED" && note.length < 5) {
      return { ok: false, error: "Khi yêu cầu chỉnh sửa, vui lòng ghi rõ lý do (tối thiểu 5 ký tự)." };
    }

    await prisma.module.update({
      where: { id: moduleId },
      data: {
        approvalStatus: decision,
        isPublished: decision === "APPROVED",
        reviewNote: note,
        reviewedAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: mod.course.ownerId,
        title:
          decision === "APPROVED"
            ? `Module “${mod.title}” đã được phê duyệt & xuất bản`
            : `Module “${mod.title}” cần chỉnh sửa trước khi xuất bản`,
        body:
          decision === "APPROVED"
            ? `Quản trị viên đã phê duyệt module trong khóa “${mod.course.title}”. Sinh viên hiện có thể học nội dung này.`
            : `Góp ý từ Quản trị viên: ${note}`,
        link: `/instructor/modules/${mod.id}`,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/approvals");
    revalidatePath(`/instructor/courses/${mod.courseId}`);
    revalidatePath(`/instructor/modules/${mod.id}`);
    revalidatePath(`/learn/course/${mod.course.slug}`);
    revalidatePath(`/courses/${mod.course.slug}`);
    return {
      ok: true,
      message: decision === "APPROVED" ? "Đã phê duyệt và xuất bản module cho sinh viên." : "Đã trả về giảng viên kèm góp ý chỉnh sửa.",
    };
  } catch (err) {
    return errOf(err);
  }
}

export async function updateSiteSettingsAction(input: {
  siteName: string;
  institutionName: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  footerNote: string;
  allowStudentSignup: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = z
      .object({
        siteName: z.string().trim().min(2, "Tên nền tảng tối thiểu 2 ký tự.").max(80),
        institutionName: z.string().trim().min(2).max(180),
        heroTitle: z.string().trim().min(5).max(200),
        heroSubtitle: z.string().trim().min(10).max(800),
        announcement: z.string().trim().max(400),
        footerNote: z.string().trim().max(300),
        allowStudentSignup: z.boolean(),
      })
      .parse(input);

    await prisma.siteSetting.upsert({
      where: { id: "default" },
      create: { id: "default", ...parsed },
      update: parsed,
    });

    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/login");
    revalidatePath("/admin/settings");
    return { ok: true, message: "Đã lưu cấu hình toàn trang web." };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminUpdateUserRoleAction(userId: string, role: Role): Promise<ActionResult> {
  try {
    const admin = await requireAdminAction();
    if (userId === admin.id) return { ok: false, error: "Không thể tự đổi vai trò của chính mình." };
    await prisma.user.update({ where: { id: userId }, data: { role } });
    revalidatePath("/admin/users");
    return { ok: true, message: "Đã cập nhật vai trò người dùng." };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminDeleteUserAction(userId: string): Promise<ActionResult> {
  try {
    const admin = await requireAdminAction();
    if (userId === admin.id) return { ok: false, error: "Không thể tự xóa tài khoản quản trị đang sử dụng." };
    const owned = await prisma.course.count({ where: { ownerId: userId } });
    if (owned > 0) return { ok: false, error: "Người dùng này đang sở hữu khóa học. Hãy xóa hoặc chuyển khóa học trước." };
    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin/users");
    revalidatePath("/admin");
    return { ok: true, message: "Đã xóa tài khoản khỏi hệ thống." };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminCloneCourseAction(courseId: string): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminAction();
    const src = await prisma.course.findUnique({
      where: { id: courseId },
      include: { modules: { orderBy: { order: "asc" }, include: { activities: { orderBy: { order: "asc" } } } } },
    });
    if (!src) return { ok: false, error: "Không tìm thấy khóa học để sao chép." };

    let slug = `${src.slug}-ban-sao-${Math.floor(100 + Math.random() * 900)}`;
    while (await prisma.course.findUnique({ where: { slug } })) {
      slug = `${src.slug}-${Date.now()}`;
    }
    let joinCode = generateJoinCode(6);
    while (await prisma.course.findUnique({ where: { joinCode } })) joinCode = generateJoinCode(6);

    const cloned = await prisma.course.create({
      data: {
        slug,
        title: `${src.title} (Bản sao)`,
        subtitle: src.subtitle,
        description: src.description,
        audience: src.audience,
        estimatedDuration: src.estimatedDuration,
        coverColor: src.coverColor,
        objectives: src.objectives as Prisma.InputJsonValue,
        status: "DRAFT",
        joinCode,
        ownerId: src.ownerId,
      },
    });

    for (const m of src.modules) {
      const newMod = await prisma.module.create({
        data: {
          courseId: cloned.id,
          order: m.order,
          title: m.title,
          summary: m.summary,
          objectives: m.objectives as Prisma.InputJsonValue,
          format: m.format,
          readingTitle: m.readingTitle,
          readingContent: m.readingContent,
          caseContent: m.caseContent,
          estimatedMinutes: m.estimatedMinutes,
          durationLabel: m.durationLabel,
          deliverables: m.deliverables,
          completionCriteria: m.completionCriteria as Prisma.InputJsonValue,
          supportNotes: m.supportNotes,
          lmsNotes: m.lmsNotes,
          instructorNotes: m.instructorNotes,
          scopeNote: m.scopeNote,
          discussionEnabled: m.discussionEnabled,
          isPublished: m.isPublished,
          approvalStatus: "APPROVED",
        },
      });
      for (const a of m.activities) {
        await prisma.activity.create({
          data: {
            moduleId: newMod.id,
            order: a.order,
            title: a.title,
            type: a.type,
            category: a.category,
            instructions: a.instructions,
            config: a.config as Prisma.InputJsonValue,
            rubric: a.rubric ? (a.rubric as Prisma.InputJsonValue) : Prisma.JsonNull,
            required: a.required,
            maxScore: a.maxScore,
            estimatedMinutes: a.estimatedMinutes,
            isPublished: a.isPublished,
          },
        });
      }
    }

    revalidatePath("/admin/courses");
    revalidatePath("/admin");
    return { ok: true, data: { id: cloned.id }, message: `Đã sao chép khóa học thành “${cloned.title}” (Mã lớp mới: ${joinCode}).` };
  } catch (err) {
    return errOf(err);
  }
}

export async function adminDeleteCourseAction(courseId: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await prisma.course.delete({ where: { id: courseId } });
    revalidatePath("/admin/courses");
    revalidatePath("/admin");
    revalidatePath("/courses");
    revalidatePath("/");
    return { ok: true, message: "Đã xóa hoàn toàn khóa học và toàn bộ dữ liệu liên quan." };
  } catch (err) {
    return errOf(err);
  }
}
