import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { buttonClass, EmptyState } from "@/components/ui";
import { AdminCoursesPanel } from "./admin-courses-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản trị toàn bộ khóa học" };

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { name: true } },
      _count: { select: { modules: true, enrollments: { where: { status: { not: "WITHDRAWN" } } } } },
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản trị toàn bộ Khóa học & Dữ liệu</h1>
          <p className="text-sm text-slate-600">Chỉnh sửa, sao chép (nhân bản cho kỳ học mới) hoặc xóa bất kỳ khóa học nào trong toàn hệ thống.</p>
        </div>
        <Link href="/instructor/courses/new" className={buttonClass("primary", "md")}>
          <Plus className="h-4 w-4" aria-hidden /> Tạo khóa học mới
        </Link>
      </div>
      {courses.length === 0 ? (
        <EmptyState title="Chưa có khóa học nào." />
      ) : (
        <AdminCoursesPanel
          courses={courses.map((c) => ({
            id: c.id,
            slug: c.slug,
            title: c.title,
            status: c.status,
            joinCode: c.joinCode,
            ownerName: c.owner.name,
            moduleCount: c._count.modules,
            studentCount: c._count.enrollments,
          }))}
        />
      )}
    </div>
  );
}
