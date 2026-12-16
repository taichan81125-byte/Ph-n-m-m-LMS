"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { actionUser, canManageCourse, loadActivityForUser, PermissionError } from "@/lib/permissions";
import { recomputeModuleProgress } from "@/lib/progress";
import {
  type BudgetConfig,
  type BudgetResponse,
  type LedgerConfig,
  type LedgerResponse,
  type QuizConfig,
  responseSchemas,
  reviewCompletionResponse,
  validateForSubmit,
} from "@/lib/activity-schemas";
import { budgetAfterEvent, budgetBalance, budgetBaseline, checkLedgerTotals, normalizeWord, scoreQuiz } from "@/lib/calc";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string };

function handleErr(err: unknown): { ok: false; error: string } {
  if (err instanceof PermissionError) return { ok: false, error: err.message };
  if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Dữ liệu không hợp lệ." };
  return { ok: false, error: "Có lỗi xảy ra, vui lòng thử lại." };
}

export async function joinCourseAction(rawCode: string): Promise<ActionResult<{ slug: string }>> {
  try {
    const user = await actionUser();
    const code = z.string().trim().min(2, "Nhập mã lớp hợp lệ.").max(30).parse(rawCode).toUpperCase();
    const course = await prisma.course.findFirst({
      where: { joinCode: { equals: code, mode: "insensitive" }, status: "PUBLISHED" },
      select: { id: true, slug: true, title: true },
    });
    if (!course) return { ok: false, error: "Không tìm thấy khóa học đang mở với mã lớp này." };

    const existing = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } });
    if (existing) {
      if (existing.status === "WITHDRAWN") {
        await prisma.enrollment.update({ where: { id: existing.id }, data: { status: "ACTIVE" } });
      }
    } else {
      await prisma.enrollment.create({ data: { userId: user.id, courseId: course.id, status: "ACTIVE" } });
    }
    revalidatePath("/learn");
    revalidatePath(`/learn/course/${course.slug}`);
    return { ok: true, data: { slug: course.slug }, message: `Đã tham gia khóa học “${course.title}”.` };
  } catch (err) {
    return handleErr(err);
  }
}

export async function markModuleReadAction(moduleId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: { select: { id: true, slug: true, status: true } } },
    });
    if (!mod || !mod.isPublished || mod.course.status !== "PUBLISHED") {
      return { ok: false, error: "Không tìm thấy module." };
    }
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: mod.courseId } },
    });
    if (!enrollment || enrollment.status === "WITHDRAWN") {
      return { ok: false, error: "Bạn chưa ghi danh khóa học này." };
    }
    await prisma.moduleProgress.upsert({
      where: { enrollmentId_moduleId: { enrollmentId: enrollment.id, moduleId } },
      create: { enrollmentId: enrollment.id, moduleId, status: "IN_PROGRESS", readAt: new Date() },
      update: { readAt: new Date() },
    });
    await recomputeModuleProgress(user.id, moduleId);
    revalidatePath(`/learn/course/${mod.course.slug}`);
    revalidatePath(`/learn/course/${mod.course.slug}/module/${mod.order}`);
    revalidatePath("/learn");
    return { ok: true, message: "Đã ghi nhận hoàn thành phần đọc." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function saveSubmissionAction(
  activityId: string,
  rawResponse: unknown,
  mode: "DRAFT" | "SUBMIT",
): Promise<ActionResult<{ submissionId: string; status: string }>> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);

    const schema = responseSchemas[activity.type];
    const parsedResponse = schema ? schema.parse(rawResponse) : reviewCompletionResponse.parse(rawResponse);

    const existing = await prisma.submission.findUnique({
      where: { activityId_userId: { activityId, userId: user.id } },
    });
    if (existing?.status === "GRADED") {
      return { ok: false, error: "Bài nộp đã được chấm nên không thể chỉnh sửa." };
    }
    if (existing?.status === "SUBMITTED" && mode === "DRAFT") {
      return { ok: false, error: "Bài đã nộp. Hãy rút bài về bản nháp trước khi sửa." };
    }

    if (mode === "SUBMIT") {
      const errs = validateForSubmit(activity.type, activity.config, parsedResponse);
      if (activity.type === "ASSIGNMENT") {
        const cfg = activity.config as { requireFile?: boolean };
        const attCount = existing ? await prisma.attachment.count({ where: { submissionId: existing.id } }) : 0;
        if (cfg.requireFile !== false && attCount === 0) {
          errs.push("Bạn cần tải lên ít nhất 1 tệp đính kèm trước khi nộp bài.");
        }
      }
      if (errs.length > 0) return { ok: false, error: errs.join(" ") };
    }

    // Tự kiểm tra tính toán cho LEDGER & BUDGET (không đánh giá quan điểm cá nhân)
    let autoResult: Prisma.InputJsonValue | undefined;
    if (activity.type === "LEDGER") {
      const cfg = activity.config as LedgerConfig;
      const resp = parsedResponse as LedgerResponse;
      autoResult = checkLedgerTotals(cfg.transactions, resp.totals) as unknown as Prisma.InputJsonValue;
    } else if (activity.type === "BUDGET") {
      const cfg = activity.config as BudgetConfig;
      const resp = parsedResponse as BudgetResponse;
      const base = budgetBaseline(cfg.sources, cfg.items);
      const after = budgetAfterEvent(cfg.sources, cfg.items, cfg.event);
      const initBal = budgetBalance(base.totalSources, [
        ...cfg.items.map((i) => resp.initial[i.id]?.amount),
        resp.reserve?.amount,
      ]);
      const updBal = budgetBalance(after.totalSources, [
        ...[...cfg.items, ...cfg.event.newItems].map((i) => resp.updated[i.id]?.amount),
        resp.updatedReserve?.amount,
      ]);
      autoResult = { base, after, initBal, updBal } as unknown as Prisma.InputJsonValue;
    }

    const nextStatus = mode === "SUBMIT" ? "SUBMITTED" : "DRAFT";
    const sub = await prisma.submission.upsert({
      where: { activityId_userId: { activityId, userId: user.id } },
      create: {
        activityId,
        userId: user.id,
        status: nextStatus,
        response: parsedResponse as Prisma.InputJsonValue,
        autoResult,
        submittedAt: mode === "SUBMIT" ? new Date() : null,
      },
      update: {
        status: nextStatus,
        response: parsedResponse as Prisma.InputJsonValue,
        autoResult,
        submittedAt: mode === "SUBMIT" ? new Date() : existing?.submittedAt,
      },
    });

    if (mode === "SUBMIT") {
      await prisma.submissionRevision.create({
        data: { submissionId: sub.id, response: parsedResponse as Prisma.InputJsonValue },
      });
    }

    await recomputeModuleProgress(user.id, activity.moduleId);
    revalidatePath(`/learn/activity/${activityId}`);
    revalidatePath(`/learn/course/${activity.module.course.slug}`);
    revalidatePath(`/learn/course/${activity.module.course.slug}/module/${activity.module.order}`);
    revalidatePath("/learn");

    return {
      ok: true,
      data: { submissionId: sub.id, status: sub.status },
      message: mode === "SUBMIT" ? "Đã nộp bài thành công." : "Đã lưu bản nháp.",
    };
  } catch (err) {
    return handleErr(err);
  }
}

export async function withdrawSubmissionAction(activityId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);
    const sub = await prisma.submission.findUnique({ where: { activityId_userId: { activityId, userId: user.id } } });
    if (!sub || sub.status !== "SUBMITTED") {
      return { ok: false, error: "Chỉ có thể rút bài đang ở trạng thái Đã nộp." };
    }
    if (activity.dueAt && new Date() > activity.dueAt) {
      return { ok: false, error: "Đã quá hạn nộp nên không thể rút bài." };
    }
    await prisma.submission.update({ where: { id: sub.id }, data: { status: "DRAFT" } });
    await recomputeModuleProgress(user.id, activity.moduleId);
    revalidatePath(`/learn/activity/${activityId}`);
    revalidatePath(`/learn/course/${activity.module.course.slug}/module/${activity.module.order}`);
    return { ok: true, message: "Đã rút bài về bản nháp. Bạn có thể chỉnh sửa và nộp lại." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function recordQuizAttemptAction(
  activityId: string,
  answers: Array<{ questionId: string; selected: number[]; timeMs: number }>,
  durationMs: number,
): Promise<ActionResult<{ score: number; maxScore: number; correctCount: number; totalCount: number; passed: boolean }>> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);
    if (activity.type !== "QUIZ") return { ok: false, error: "Hoạt động không phải quiz." };
    const cfg = activity.config as QuizConfig;
    const cleanAnswers = z
      .array(
        z.object({
          questionId: z.string().max(60),
          selected: z.array(z.number().int().min(0).max(10)).max(10),
          timeMs: z.number().int().min(0).max(600_000),
        }),
      )
      .max(60)
      .parse(answers);

    const scored = scoreQuiz(cfg.questions, cleanAnswers, { timeLimitSec: cfg.timeLimitSec, speedBonus: cfg.speedBonus });
    await prisma.quizAttempt.create({
      data: {
        activityId,
        userId: user.id,
        score: scored.score,
        maxScore: scored.maxScore,
        correctCount: scored.correctCount,
        totalCount: scored.totalCount,
        answers: scored.detail as unknown as Prisma.InputJsonValue,
        durationMs: Math.max(0, Math.min(3_600_000, Math.trunc(durationMs))),
      },
    });

    const pct = scored.totalCount ? Math.round((scored.correctCount / scored.totalCount) * 100) : 100;
    const passed = pct >= (cfg.passPercent ?? 0);
    if (passed) {
      const best = await prisma.quizAttempt.aggregate({ where: { activityId, userId: user.id }, _max: { score: true } });
      await prisma.submission.upsert({
        where: { activityId_userId: { activityId, userId: user.id } },
        create: {
          activityId,
          userId: user.id,
          status: "SUBMITTED",
          response: { completed: true, stats: { bestScore: best._max.score ?? scored.score, lastPercent: pct } },
          submittedAt: new Date(),
        },
        update: {
          status: "SUBMITTED",
          response: { completed: true, stats: { bestScore: best._max.score ?? scored.score, lastPercent: pct } },
          submittedAt: new Date(),
        },
      });
      await recomputeModuleProgress(user.id, activity.moduleId);
    }

    revalidatePath(`/learn/activity/${activityId}`);
    revalidatePath(`/learn/course/${activity.module.course.slug}/module/${activity.module.order}`);
    return { ok: true, data: { score: scored.score, maxScore: scored.maxScore, correctCount: scored.correctCount, totalCount: scored.totalCount, passed } };
  } catch (err) {
    return handleErr(err);
  }
}

export async function completeReviewActivityAction(
  activityId: string,
  stats: Record<string, number | string | boolean> = {},
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);
    const payload = reviewCompletionResponse.parse({ completed: true, stats });
    await prisma.submission.upsert({
      where: { activityId_userId: { activityId, userId: user.id } },
      create: { activityId, userId: user.id, status: "SUBMITTED", response: payload as Prisma.InputJsonValue, submittedAt: new Date() },
      update: { status: "SUBMITTED", response: payload as Prisma.InputJsonValue, submittedAt: new Date() },
    });
    await recomputeModuleProgress(user.id, activity.moduleId);
    revalidatePath(`/learn/activity/${activityId}`);
    revalidatePath(`/learn/course/${activity.module.course.slug}/module/${activity.module.order}`);
    return { ok: true, message: "Đã ghi nhận hoàn thành hoạt động ôn tập." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function addBoardPostAction(
  activityId: string,
  input: { column: string; body: string; color: string; isAnonymous: boolean },
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);
    if (activity.type !== "BOARD") return { ok: false, error: "Hoạt động không phải bảng cộng tác." };
    const data = z
      .object({
        column: z.string().trim().min(1).max(60),
        body: z.string().trim().min(1, "Nội dung không được để trống.").max(500, "Tối đa 500 ký tự."),
        color: z.enum(["yellow", "teal", "sky", "rose", "violet", "amber"]).default("yellow"),
        isAnonymous: z.boolean().default(false),
      })
      .parse(input);

    await prisma.boardPost.create({
      data: { activityId, authorId: user.id, column: data.column, body: data.body, color: data.color, isAnonymous: data.isAnonymous },
    });
    await prisma.submission.upsert({
      where: { activityId_userId: { activityId, userId: user.id } },
      create: { activityId, userId: user.id, status: "SUBMITTED", response: { completed: true, stats: {} }, submittedAt: new Date() },
      update: { status: "SUBMITTED", submittedAt: new Date() },
    });
    await recomputeModuleProgress(user.id, activity.moduleId);
    revalidatePath(`/learn/activity/${activityId}`);
    return { ok: true, message: "Đã dán ghi chú lên bảng." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function toggleBoardReactionAction(postId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const post = await prisma.boardPost.findUnique({ where: { id: postId }, select: { id: true, activityId: true } });
    if (!post) return { ok: false, error: "Không tìm thấy ghi chú." };
    await loadActivityForUser(user, post.activityId);
    const existing = await prisma.boardReaction.findUnique({ where: { postId_userId: { postId, userId: user.id } } });
    if (existing) await prisma.boardReaction.delete({ where: { id: existing.id } });
    else await prisma.boardReaction.create({ data: { postId, userId: user.id } });
    revalidatePath(`/learn/activity/${post.activityId}`);
    return { ok: true };
  } catch (err) {
    return handleErr(err);
  }
}

export async function deleteBoardPostAction(postId: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const post = await prisma.boardPost.findUnique({
      where: { id: postId },
      include: { activity: { include: { module: { include: { course: { select: { ownerId: true } } } } } } },
    });
    if (!post) return { ok: false, error: "Không tìm thấy ghi chú." };
    const canModerate = canManageCourse(user, post.activity.module.course);
    if (post.authorId !== user.id && !canModerate) return { ok: false, error: "Bạn không có quyền xóa ghi chú này." };
    await prisma.boardPost.delete({ where: { id: postId } });
    revalidatePath(`/learn/activity/${post.activityId}`);
    return { ok: true };
  } catch (err) {
    return handleErr(err);
  }
}

export async function addWordEntriesAction(activityId: string, rawWords: string[]): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const { activity } = await loadActivityForUser(user, activityId);
    if (activity.type !== "WORDCLOUD") return { ok: false, error: "Hoạt động không phải đám mây từ khóa." };
    const cfg = activity.config as { maxEntries?: number };
    const maxEntries = cfg.maxEntries ?? 3;
    const existingCount = await prisma.wordEntry.count({ where: { activityId, userId: user.id } });
    const remaining = Math.max(0, maxEntries - existingCount);
    if (remaining === 0) return { ok: false, error: `Bạn đã gửi đủ ${maxEntries} từ/cụm từ.` };

    const words = rawWords
      .map(normalizeWord)
      .filter((w) => w.length > 0)
      .slice(0, remaining);
    if (words.length === 0) return { ok: false, error: "Hãy nhập ít nhất một từ hoặc cụm từ." };

    await prisma.wordEntry.createMany({ data: words.map((text) => ({ activityId, userId: user.id, text })) });
    await prisma.submission.upsert({
      where: { activityId_userId: { activityId, userId: user.id } },
      create: { activityId, userId: user.id, status: "SUBMITTED", response: { completed: true, stats: { count: existingCount + words.length } }, submittedAt: new Date() },
      update: { status: "SUBMITTED", submittedAt: new Date() },
    });
    await recomputeModuleProgress(user.id, activity.moduleId);
    revalidatePath(`/learn/activity/${activityId}`);
    return { ok: true, message: "Đã gửi từ khóa." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function addDiscussionPostAction(
  moduleId: string,
  input: { body: string; parentId?: string | null; isAnonymous: boolean; activityId?: string },
): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const mod = await prisma.module.findUnique({
      where: { id: moduleId },
      include: { course: { select: { id: true, slug: true, ownerId: true, status: true } } },
    });
    if (!mod || !mod.discussionEnabled) return { ok: false, error: "Thảo luận đang tắt ở module này." };
    const manage = canManageCourse(user, mod.course);
    const enrolled = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: mod.courseId } } });
    if (!manage && (!enrolled || enrolled.status === "WITHDRAWN")) return { ok: false, error: "Bạn chưa ghi danh khóa học này." };

    const data = z
      .object({
        body: z.string().trim().min(2, "Nội dung quá ngắn.").max(2000, "Tối đa 2.000 ký tự."),
        parentId: z.string().uuid().nullable().optional(),
        isAnonymous: z.boolean().default(false),
      })
      .parse(input);

    if (data.parentId) {
      const parent = await prisma.discussionPost.findUnique({ where: { id: data.parentId }, select: { moduleId: true, parentId: true } });
      if (!parent || parent.moduleId !== moduleId || parent.parentId) {
        return { ok: false, error: "Chỉ hỗ trợ trả lời một cấp." };
      }
    }

    await prisma.discussionPost.create({
      data: { moduleId, authorId: user.id, parentId: data.parentId ?? null, body: data.body, isAnonymous: data.isAnonymous },
    });

    // Đánh dấu hoàn thành hoạt động DISCUSSION trong module (nếu có)
    const discActivities = await prisma.activity.findMany({ where: { moduleId, type: "DISCUSSION", isPublished: true }, select: { id: true } });
    for (const a of discActivities) {
      await prisma.submission.upsert({
        where: { activityId_userId: { activityId: a.id, userId: user.id } },
        create: { activityId: a.id, userId: user.id, status: "SUBMITTED", response: { completed: true, stats: {} }, submittedAt: new Date() },
        update: { status: "SUBMITTED", submittedAt: new Date() },
      });
    }
    if (discActivities.length) await recomputeModuleProgress(user.id, moduleId);

    revalidatePath(`/learn/course/${mod.course.slug}/module/${mod.order}`);
    if (input.activityId) revalidatePath(`/learn/activity/${input.activityId}`);
    return { ok: true, message: "Đã đăng thảo luận." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function toggleHideContentAction(kind: "board" | "word" | "discussion", id: string, hide: boolean): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (kind === "board") {
      const p = await prisma.boardPost.findUnique({
        where: { id },
        include: { activity: { include: { module: { include: { course: { select: { ownerId: true } } } } } } },
      });
      if (!p || !canManageCourse(user, p.activity.module.course)) throw new PermissionError();
      await prisma.boardPost.update({ where: { id }, data: { isHidden: hide } });
      revalidatePath(`/learn/activity/${p.activityId}`);
    } else if (kind === "word") {
      const w = await prisma.wordEntry.findUnique({
        where: { id },
        include: { activity: { include: { module: { include: { course: { select: { ownerId: true } } } } } } },
      });
      if (!w || !canManageCourse(user, w.activity.module.course)) throw new PermissionError();
      await prisma.wordEntry.update({ where: { id }, data: { isHidden: hide } });
      revalidatePath(`/learn/activity/${w.activityId}`);
    } else {
      const d = await prisma.discussionPost.findUnique({
        where: { id },
        include: { module: { include: { course: { select: { ownerId: true, slug: true } } } } },
      });
      if (!d || !canManageCourse(user, d.module.course)) throw new PermissionError();
      await prisma.discussionPost.update({ where: { id }, data: { isHidden: hide } });
      revalidatePath(`/learn/course/${d.module.course.slug}/module/${d.module.order}`);
    }
    return { ok: true };
  } catch (err) {
    return handleErr(err);
  }
}

export async function markNotificationsReadAction(id?: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    if (id) {
      await prisma.notification.updateMany({ where: { id, userId: user.id, readAt: null }, data: { readAt: new Date() } });
    } else {
      await prisma.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
    }
    revalidatePath("/learn/notifications");
    revalidatePath("/learn");
    return { ok: true };
  } catch (err) {
    return handleErr(err);
  }
}

export async function updateProfileAction(name: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const clean = z.string().trim().min(2, "Tên tối thiểu 2 ký tự.").max(100).parse(name);
    await prisma.user.update({ where: { id: user.id }, data: { name: clean } });
    revalidatePath("/learn/account");
    return { ok: true, message: "Đã cập nhật tên hiển thị." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function changePasswordAction(currentPassword: string, newPassword: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const parsed = z.object({ current: z.string().min(1), next: z.string().min(6, "Mật khẩu mới tối thiểu 6 ký tự.").max(100) }).parse({
      current: currentPassword,
      next: newPassword,
    });
    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
    if (!dbUser || !(await bcrypt.compare(parsed.current, dbUser.passwordHash))) {
      return { ok: false, error: "Mật khẩu hiện tại không đúng." };
    }
    const hash = await bcrypt.hash(parsed.next, 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hash } });
    return { ok: true, message: "Đã đổi mật khẩu." };
  } catch (err) {
    return handleErr(err);
  }
}

export async function requestDataDeletionAction(note: string): Promise<ActionResult> {
  try {
    const user = await actionUser();
    const cleanNote = z.string().trim().max(500).parse(note);
    await prisma.dataRequest.create({ data: { userId: user.id, type: "DELETE_ACCOUNT", note: cleanNote } });
    revalidatePath("/learn/account");
    return { ok: true, message: "Đã gửi yêu cầu xóa tài khoản và dữ liệu tới quản trị viên." };
  } catch (err) {
    return handleErr(err);
  }
}
