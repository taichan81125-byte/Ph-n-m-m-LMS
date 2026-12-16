import Link from "next/link";
import { ArrowRight, Clock, Layers, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { CourseCard } from "@/components/course-card";
import { SITE_IMAGES } from "@/lib/media";
import { Badge, buttonClass, Card, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Danh mục khóa học" };

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "asc" },
    include: {
      modules: { where: { isPublished: true }, orderBy: { order: "asc" }, select: { id: true, order: true, title: true } },
      _count: { select: { modules: { where: { isPublished: true } } } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-10">
        <img src={SITE_IMAGES.heroCampus} alt="Trường Đại học Giáo dục – ĐHQGHN" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Danh mục khóa học trực tuyến</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-200">
            Chọn khóa học để xem thiết kế tổng thể, lộ trình module và tham gia lớp học bằng mã lớp do giảng viên cung cấp.
          </p>
        </div>
      </div>

      {courses.length === 0 ? (
        <EmptyState title="Chưa có khóa học nào được xuất bản." />
      ) : courses.length <= 2 ? (
        <div className="space-y-5">
          {courses.map((c) => (
            <Card key={c.id} className="card-interactive overflow-hidden">
              <div className="grid md:grid-cols-12">
                <div className="relative min-h-[220px] bg-slate-900 md:col-span-5">
                  <img src={SITE_IMAGES.courseCover} alt={c.title} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/20" />
                  <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-teal-300">{c.subtitle ?? "Khóa học"}</p>
                      <h2 className="mt-1.5 text-xl font-bold">{c.title}</h2>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-200">
                      <span className="flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" aria-hidden /> {c._count.modules} module
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden /> {c.estimatedDuration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden /> {c.audience}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col justify-between p-6 md:col-span-7">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Các module trong khóa</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {c.modules.map((m) => (
                        <div key={m.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                          <span className="font-bold text-brand-700">M{m.order}</span>
                          <span className="line-clamp-1">{m.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <Badge tone="brand">Mã lớp: {c.joinCode}</Badge>
                    <Link href={`/courses/${c.slug}`} className={buttonClass("primary", "sm")}>
                      Xem chi tiết khóa học <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} moduleCount={c._count.modules} href={`/courses/${c.slug}`} />
          ))}
        </div>
      )}
    </div>
  );
}
