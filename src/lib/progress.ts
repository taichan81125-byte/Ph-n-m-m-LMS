import "server-only";
import { prisma } from "@/lib/db";

const DONE_STATUSES = ["SUBMITTED", "GRADED"] as const;

/** Tính lại tiến độ một module cho một sinh viên và cập nhật trạng thái khóa học. */
export async function recomputeModuleProgress(userId: string, moduleId: string) {
  const mod = await prisma.module.findUnique({
    where: { id: moduleId },
    select: { id: true, courseId: true, activities: { where: { isPublished: true }, select: { id: true, required: true } } },
  });
  if (!mod) return;
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: mod.courseId } } });
  if (!enrollment || enrollment.status === "WITHDRAWN") return;

  const subs = await prisma.submission.findMany({
    where: { userId, activityId: { in: mod.activities.map((a) => a.id) } },
    select: { activityId: true, status: true },
  });
  const existing = await prisma.moduleProgress.findUnique({
    where: { enrollmentId_moduleId: { enrollmentId: enrollment.id, moduleId } },
  });
  const required = mod.activities.filter((a) => a.required);
  const doneRequired = required.filter((a) => subs.some((s) => s.activityId === a.id && (DONE_STATUSES as readonly string[]).includes(s.status)));
  const read = !!existing?.readAt;
  const complete = read && doneRequired.length === required.length;
  const started = read || subs.length > 0;
  const status = complete ? "COMPLETED" : started ? "IN_PROGRESS" : "NOT_STARTED";

  await prisma.moduleProgress.upsert({
    where: { enrollmentId_moduleId: { enrollmentId: enrollment.id, moduleId } },
    create: { enrollmentId: enrollment.id, moduleId, status, completedAt: complete ? new Date() : null },
    update: { status, completedAt: complete ? existing?.completedAt ?? new Date() : null },
  });

  await recomputeEnrollment(enrollment.id, mod.courseId);
}

export async function recomputeEnrollment(enrollmentId: string, courseId: string) {
  const [moduleCount, completedCount, enrollment] = await Promise.all([
    prisma.module.count({ where: { courseId, isPublished: true, approvalStatus: "APPROVED" } }),
    prisma.moduleProgress.count({ where: { enrollmentId, status: "COMPLETED", module: { isPublished: true, approvalStatus: "APPROVED" } } }),
    prisma.enrollment.findUnique({ where: { id: enrollmentId } }),
  ]);
  if (!enrollment || enrollment.status === "WITHDRAWN") return;
  const done = moduleCount > 0 && completedCount >= moduleCount;
  if (done && enrollment.status !== "COMPLETED") {
    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { status: "COMPLETED", completedAt: new Date() } });
  } else if (!done && enrollment.status === "COMPLETED") {
    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { status: "ACTIVE", completedAt: null } });
  }
}

/** Tiến độ tổng hợp cho một sinh viên trong một khóa học. */
export async function getCourseProgress(userId: string, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
    include: { progress: true },
  });
  const modules = await prisma.module.findMany({
    where: { courseId, isPublished: true, approvalStatus: "APPROVED" },
    orderBy: { order: "asc" },
    select: { id: true, order: true, title: true },
  });
  const byModule = new Map(enrollment?.progress.map((p) => [p.moduleId, p]) ?? []);
  const items = modules.map((m, idx) => {
    const status = byModule.get(m.id)?.status ?? "NOT_STARTED";
    const prevDone = idx === 0 || (byModule.get(modules[idx - 1].id)?.status ?? "NOT_STARTED") === "COMPLETED";
    return { ...m, status, readAt: byModule.get(m.id)?.readAt ?? null, unlocked: prevDone };
  });
  const completed = items.filter((i) => i.status === "COMPLETED").length;
  const percent = modules.length ? Math.round((completed / modules.length) * 100) : 0;
  const next = items.find((i) => i.status !== "COMPLETED" && i.unlocked) ?? items.find((i) => i.status !== "COMPLETED") ?? null;
  return { enrollment, items, completed, total: modules.length, percent, next };
}

/** Checklist điều kiện hoàn thành một module (để mở khóa module tiếp theo). */
export async function getModuleChecklist(userId: string, moduleId: string) {
  const mod = await prisma.module.findUnique({
    where: { id: moduleId },
    select: {
      id: true,
      order: true,
      title: true,
      courseId: true,
      readingContent: true,
      activities: { where: { isPublished: true, required: true }, orderBy: { order: "asc" }, select: { id: true, title: true } },
    },
  });
  if (!mod) return null;
  const enrollment = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: mod.courseId } } });
  const [prog, subs] = await Promise.all([
    enrollment
      ? prisma.moduleProgress.findUnique({ where: { enrollmentId_moduleId: { enrollmentId: enrollment.id, moduleId } } })
      : Promise.resolve(null),
    prisma.submission.findMany({
      where: { userId, activityId: { in: mod.activities.map((a) => a.id) }, status: { in: ["SUBMITTED", "GRADED"] } },
      select: { activityId: true },
    }),
  ]);
  const doneSet = new Set(subs.map((s) => s.activityId));
  const needsRead = mod.readingContent.trim().length > 0;
  const readDone = !needsRead || !!prog?.readAt;
  const requiredActivities = mod.activities.map((a) => ({ id: a.id, title: a.title, done: doneSet.has(a.id) }));
  const allDone = readDone && requiredActivities.every((a) => a.done);
  return { order: mod.order, title: mod.title, needsRead, readDone, requiredActivities, allDone };
}
