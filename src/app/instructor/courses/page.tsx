import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { Badge, buttonClass, Card, CardBody, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý khóa học" };

export default async function InstructorCoursesPage() {
  const user = await requireStaff();
  const courses = await prisma.course.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { modules: true, enrollments: { where: { status: { not: "WITHDRAWN" } } } } } },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Khóa học của tôi</h1>
          <p className="text-sm text-slate-600">Tạo khóa học mới, thêm module bài học và quản lý sinh viên ghi danh.</p>
        </div>
        <Link href="/instructor/courses/new" className={buttonClass("primary", "md")}>
          <Plus className="h-4 w-4" aria-hidden /> Tạo khóa học mới
        </Link>
      </div>

      {courses.length === 0 ? (
        <EmptyState title="Chưa có khóa học nào." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((c) => (
            <Card key={c.id}>
              <CardBody className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-slate-900">{c.title}</h2>
                    <p className="text-xs text-slate-500">Slug: {c.slug}</p>
                  </div>
                  <Badge tone={c.status === "PUBLISHED" ? "emerald" : c.status === "DRAFT" ? "amber" : "slate"}>{c.status}</Badge>
                </div>
                <p className="line-clamp-2 text-sm text-slate-600">{c.description}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <Badge tone="brand">Mã lớp: {c.joinCode}</Badge>
                  <Badge tone="slate">{c._count.modules} module</Badge>
                  <Badge tone="slate">{c._count.enrollments} sinh viên</Badge>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link href={`/instructor/courses/${c.id}`} className={buttonClass("primary", "sm")}>
                    Quản lý & thêm module
                  </Link>
                  <Link href={`/learn/course/${c.slug}`} className={buttonClass("outline", "sm")}>
                    Xem trước
                  </Link>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
