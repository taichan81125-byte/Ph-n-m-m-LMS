import "server-only";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isDemo: boolean;
};

/** Lấy người dùng từ session + kiểm tra lại trong DB (được cache theo từng request). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  const id = (session?.user as { id?: string } | undefined)?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, isActive: true, isDemo: true },
  });
  if (!user || !user.isActive) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role, isDemo: user.isDemo };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export function isStaff(user: Pick<CurrentUser, "role">) {
  return user.role === "INSTRUCTOR" || user.role === "ADMIN";
}

export async function requireStaff(): Promise<CurrentUser> {
  const user = await requireUser();
  if (!isStaff(user)) redirect("/learn");
  return user;
}

export function canManageCourse(user: Pick<CurrentUser, "id" | "role">, course: { ownerId: string }) {
  return user.role === "ADMIN" || (user.role === "INSTRUCTOR" && course.ownerId === user.id);
}

/**
 * Quyền truy cập nội dung một khóa học: giảng viên phụ trách/ADMIN hoặc sinh viên đã ghi danh (không WITHDRAWN).
 */
export async function getCourseAccess(user: CurrentUser, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true, ownerId: true, status: true } });
  if (!course) return null;
  const manage = canManageCourse(user, course);
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId } },
  });
  const enrolled = !!enrollment && enrollment.status !== "WITHDRAWN";
  if (!manage && (!enrolled || course.status !== "PUBLISHED")) return null;
  return { manage, enrollment: enrolled ? enrollment : null };
}

export async function requireCourseAccess(user: CurrentUser, courseId: string) {
  const access = await getCourseAccess(user, courseId);
  if (!access) notFound();
  return access;
}

/** Dùng trong server actions: ném lỗi thay vì redirect. */
export class PermissionError extends Error {
  constructor(message = "Bạn không có quyền thực hiện thao tác này.") {
    super(message);
  }
}

export async function actionUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new PermissionError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
  return user;
}

/** Tải hoạt động + kiểm tra quyền truy cập cho server action. */
export async function loadActivityForUser(user: CurrentUser, activityId: string) {
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { module: { include: { course: { select: { id: true, ownerId: true, status: true, slug: true, title: true } } } } },
  });
  if (!activity) throw new PermissionError("Không tìm thấy hoạt động.");
  const access = await getCourseAccess(user, activity.module.courseId);
  if (!access) throw new PermissionError();
  if (!access.manage && (!activity.isPublished || !activity.module.isPublished)) throw new PermissionError();
  return { activity, access };
}

export async function assertManageCourse(user: CurrentUser, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { ownerId: true } });
  if (!course || !canManageCourse(user, course)) throw new PermissionError();
}
