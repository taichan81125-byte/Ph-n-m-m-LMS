import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft, Clock, ExternalLink, Gamepad2, Lock, NotebookPen, Video } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireCourseAccess, requireUser } from "@/lib/permissions";
import { getCourseProgress } from "@/lib/progress";
import { getModuleBanner, SITE_IMAGES } from "@/lib/media";
import { Badge, buttonClass, Card, CardBody } from "@/components/ui";
import { ModuleStatusBadge, PrivacyNotice, ProgressBar } from "@/components/status";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LearnCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: {
          activities: {
            where: { isPublished: true },
            select: { id: true, category: true, required: true },
          },
        },
      },
    },
  });
  if (!course) notFound();
  const access = await requireCourseAccess(user, course.id);
  const visibleModules = access.manage
    ? course.modules
    : course.modules.filter((m) => m.isPublished && m.approvalStatus === "APPROVED");
  const [prog, liveSessions] = await Promise.all([
    getCourseProgress(user.id, course.id),
    prisma.liveSession.findMany({
      where: { courseId: course.id, startsAt: { gte: new Date(Date.now() - 2 * 3600 * 1000) } },
      orderBy: { startsAt: "asc" },
      include: { createdBy: { select: { name: true } } },
      take: 5,
    }),
  ]);
  const progByMod = new Map(prog.items.map((i) => [i.id, i]));

  return (
    <div className="space-y-6">
      <Link href="/learn" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
        <ChevronLeft className="h-4 w-4" aria-hidden /> Quay lại Bảng điều khiển
      </Link>

      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
        <img src={SITE_IMAGES.courseCover} alt={course.title} className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-teal-300">{course.subtitle}</p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{course.title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-200">{course.description}</p>
            </div>
            {access.manage && (
              <div className="flex flex-wrap gap-2">
                <Link href={`/instructor/courses/${course.id}`} className={buttonClass("secondary", "sm")}>
                  Quản trị khóa học
                </Link>
              </div>
            )}
          </div>
          {!access.manage && (
            <div className="mt-5 max-w-md rounded-xl border border-white/15 bg-slate-950/50 p-3">
              <div className="mb-1 flex justify-between text-xs">
                <span>Tiến độ khóa học ({prog.completed}/{prog.total} module)</span>
                <span className="font-semibold">{prog.percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-teal-400" style={{ width: `${prog.percent}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      <PrivacyNotice />

      {liveSessions.length > 0 && (
        <Card className="border-brand-200 bg-brand-50/40">
          <CardBody className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-brand-950">
              <Video className="h-5 w-5 text-brand-700" aria-hidden /> Lịch học trực tuyến Google Meet sắp tới
            </h2>
            <div className="space-y-2">
              {liveSessions.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-200/80 bg-white p-3.5 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{s.title}</p>
                    <p className="text-xs text-slate-600">
                      Thời gian: <strong>{formatDateTime(s.startsAt)}</strong> ({s.durationMinutes} phút) · Giảng viên: {s.createdBy.name}
                    </p>
                    {s.description && <p className="mt-0.5 text-xs text-slate-500">{s.description}</p>}
                  </div>
                  <a href={s.meetUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm")}>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Tham gia Google Meet
                  </a>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Danh sách module</h2>
          <p className="text-xs text-slate-500">Hoàn thành phần đọc và bài tập bắt buộc của mỗi module để mở khóa module tiếp theo</p>
        </div>
        {visibleModules.map((m) => {
          const coreCount = m.activities.filter((a) => a.category === "CORE").length;
          const reviewCount = m.activities.filter((a) => a.category === "REVIEW").length;
          const info = progByMod.get(m.id);
          const st = info?.status ?? "NOT_STARTED";
          const unlocked = access.manage || (info?.unlocked ?? m.order === 1);
          const banner = getModuleBanner(m.order);
          return (
            <Card key={m.id} className={unlocked ? "card-interactive" : "opacity-75"}>
              <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:w-32">
                  <img src={banner.src} alt={banner.alt} className={`h-full w-full object-cover ${unlocked ? "" : "grayscale"}`} />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-slate-950/75 px-2 py-0.5 text-[11px] font-bold text-white">
                    {unlocked ? `M${String(m.order).padStart(2, "0")}` : <Lock className="h-3 w-3" aria-hidden />}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{m.title}</h3>
                    {!m.isPublished && <Badge tone="amber">Nháp</Badge>}
                    {!access.manage && (unlocked ? <ModuleStatusBadge status={st} /> : <Badge tone="slate">Chưa mở khóa</Badge>)}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{m.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden /> {m.durationLabel || `${m.estimatedMinutes} phút`}
                    </span>
                    <span className="flex items-center gap-1">
                      <NotebookPen className="h-3.5 w-3.5" aria-hidden /> {coreCount} bài tập
                    </span>
                    <span className="flex items-center gap-1">
                      <Gamepad2 className="h-3.5 w-3.5" aria-hidden /> {reviewCount} ôn tập
                    </span>
                  </div>
                </div>
                {unlocked ? (
                  <Link href={`/learn/course/${course.slug}/module/${m.order}`} className={buttonClass("primary", "sm")}>
                    Mở module <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-500">
                    <Lock className="h-3.5 w-3.5" aria-hidden /> Hoàn thành Module {m.order - 1}
                  </span>
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>

      {!access.manage && <ProgressBar percent={prog.percent} label={`Hoàn thành ${prog.completed}/${prog.total} module`} className="hidden" />}
    </div>
  );
}
