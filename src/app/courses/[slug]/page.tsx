import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Laptop, Layers, ShieldCheck, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/permissions";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { SITE_IMAGES } from "@/lib/media";
import { Badge, buttonClass, Card, CardBody } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CoursePublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      owner: { select: { name: true } },
      modules: {
        where: { isPublished: true },
        orderBy: { order: "asc" },
        include: {
          activities: {
            where: { isPublished: true },
            orderBy: { order: "asc" },
            select: { id: true, title: true, type: true, category: true },
          },
        },
      },
    },
  });
  if (!course || course.status !== "PUBLISHED") notFound();
  const user = await getCurrentUser();
  const enrolled = user
    ? await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: course.id } } })
    : null;
  const objectives = (course.objectives as string[]) ?? [];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-10">
        <img src={SITE_IMAGES.courseCover} alt={course.title} className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <p className="text-sm text-teal-300">{course.subtitle}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{course.title}</h1>
          <p className="mt-3 max-w-3xl text-slate-200">{course.description}</p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" aria-hidden /> <strong>Đối tượng:</strong> {course.audience}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" aria-hidden /> <strong>Thời lượng:</strong> {course.estimatedDuration}
            </span>
            <span className="flex items-center gap-1.5">
              <Laptop className="h-4 w-4" aria-hidden /> <strong>Hình thức:</strong> Trực tuyến (tự học + thực hành cá nhân + tương tác & phản hồi trên LMS)
            </span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {enrolled && enrolled.status !== "WITHDRAWN" ? (
              <Link href={`/learn/course/${course.slug}`} className={buttonClass("secondary", "lg")}>
                Vào học
              </Link>
            ) : user ? (
              <Link href={`/learn?join=1`} className={buttonClass("secondary", "lg")}>
                Nhập mã lớp để tham gia
              </Link>
            ) : (
              <Link href="/login" className={buttonClass("secondary", "lg")}>
                Đăng nhập để học
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardBody>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
                <Layers className="h-5 w-5 text-brand-700" aria-hidden /> Lộ trình {course.modules.length} module bài học
              </h2>
              <ol className="space-y-3">
                {course.modules.map((m) => {
                  const modObj = (m.objectives as string[]) ?? [];
                  return (
                    <li key={m.id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 font-semibold text-brand-800">{m.order}</span>
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-900">{m.title}</h3>
                          <p className="mt-0.5 text-sm text-slate-600">{m.summary}</p>
                          {modObj.length > 0 && (
                            <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                              {modObj.map((o) => (
                                <li key={o}>{o}</li>
                              ))}
                            </ul>
                          )}
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span>{m.durationLabel || `${m.estimatedMinutes} phút`}</span>
                            <span>·</span>
                            {m.activities.map((a) => (
                              <Badge key={a.id} tone={a.category === "REVIEW" ? "violet" : "brand"}>
                                {ACTIVITY_TYPE_LABELS[a.type]}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardBody>
          </Card>
        </div>
        <div className="space-y-6">
          {objectives.length > 0 && (
            <Card>
              <CardBody>
                <h2 className="mb-3 text-lg font-semibold">Mục tiêu chung của khóa học</h2>
                <ul className="space-y-2 text-sm text-slate-700">
                  {objectives.map((o) => (
                    <li key={o} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /> {o}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
          <Card>
            <CardBody className="text-sm text-slate-700">
              <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden /> Quyền riêng tư & Bản quyền số
              </h2>
              <p>
                Mọi bài tập dùng dữ liệu giả định phục vụ dạy học kỹ năng. Khóa học không tư vấn tài chính cá nhân, không khuyến nghị đầu tư hay vay
                mượn và không áp tỷ lệ ngân sách cố định.
              </p>
              <p className="mt-2 text-xs text-slate-500">Giảng viên phụ trách: {course.owner.name}</p>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Ma trận liên kết thiết kế sư phạm tổng thể */}
      {course.modules.length > 0 && (
        <Card>
          <CardBody>
            <h2 className="mb-1 text-lg font-semibold text-slate-900">Ma trận thiết kế tổng thể khóa học</h2>
            <p className="mb-4 text-xs text-slate-500">
              Thể hiện sự liên kết giữa mục tiêu, nội dung, hoạt động học tập, sản phẩm minh chứng và hình thức đánh giá qua từng module.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="border border-slate-200 px-3 py-2 w-24">Module</th>
                    <th className="border border-slate-200 px-3 py-2">Nội dung chính</th>
                    <th className="border border-slate-200 px-3 py-2">Hoạt động học & ôn tập</th>
                    <th className="border border-slate-200 px-3 py-2">Sản phẩm / Minh chứng</th>
                  </tr>
                </thead>
                <tbody>
                  {course.modules.map((m) => (
                    <tr key={m.id}>
                      <td className="border border-slate-200 px-3 py-2 font-semibold text-brand-800">
                        Module {String(m.order).padStart(2, "0")}
                      </td>
                      <td className="border border-slate-200 px-3 py-2">
                        <p className="font-medium text-slate-900">{m.title}</p>
                        <p className="text-xs text-slate-500">{m.durationLabel || `${m.estimatedMinutes} phút`}</p>
                      </td>
                      <td className="border border-slate-200 px-3 py-2">
                        <ul className="list-disc pl-4 text-xs text-slate-700">
                          {m.activities.map((a) => (
                            <li key={a.id}>{a.title}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="border border-slate-200 px-3 py-2 text-xs text-slate-700">{m.deliverables || "Hoàn thành hoạt động trong module"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
