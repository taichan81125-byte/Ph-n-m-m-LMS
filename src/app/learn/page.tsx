import Link from "next/link";
import { ArrowRight, Bell, BookOpen, CheckCircle2, Clock, ExternalLink, Gamepad2, Layers, Lock, Sparkles, Video } from "lucide-react";
import { requireUser, isStaff } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getCourseProgress } from "@/lib/progress";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { SITE_IMAGES } from "@/lib/media";
import { Badge, buttonClass, Card, CardBody, EmptyState } from "@/components/ui";
import { ProgressBar } from "@/components/status";
import { JoinCourseBox } from "./join-course-box";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bảng điều khiển học tập" };

export default async function LearnDashboardPage({ searchParams }: { searchParams: Promise<{ join?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;

  const [enrollments, notifications] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id, status: { not: "WITHDRAWN" }, course: { status: "PUBLISHED" } },
      include: {
        course: {
          include: {
            _count: { select: { modules: { where: { isPublished: true } } } },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const progressList = await Promise.all(enrollments.map((e) => getCourseProgress(user.id, e.courseId)));
  const totalCompletedMods = progressList.reduce((acc, p) => acc + p.completed, 0);
  const totalMods = progressList.reduce((acc, p) => acc + p.total, 0);
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  // Lấy vài hoạt động ôn tập nổi bật và lịch học Google Meet sắp tới từ các khóa đã ghi danh
  const enrolledCourseIds = enrollments.map((e) => e.courseId);
  const [quickReviews, upcomingMeets] = enrolledCourseIds.length
    ? await Promise.all([
        prisma.activity.findMany({
          where: {
            category: "REVIEW",
            isPublished: true,
            module: { courseId: { in: enrolledCourseIds }, isPublished: true, approvalStatus: "APPROVED" },
          },
          orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
          take: 5,
          select: { id: true, title: true, type: true, module: { select: { order: true } } },
        }),
        prisma.liveSession.findMany({
          where: { courseId: { in: enrolledCourseIds }, startsAt: { gte: new Date(Date.now() - 2 * 3600 * 1000) } },
          orderBy: { startsAt: "asc" },
          include: { course: { select: { title: true } }, createdBy: { select: { name: true } } },
          take: 4,
        }),
      ])
    : [[], []];

  return (
    <div className="space-y-8">
      {/* WELCOME BANNER + JOIN CODE */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <img src={SITE_IMAGES.studyHall} alt="Không gian học tập Trường Đại học Giáo dục" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="relative grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">Bảng điều khiển học tập</p>
            <h1 className="text-2xl font-bold sm:text-3xl">Xin chào, {user.name}</h1>
            <p className="text-sm text-brand-50/90">
              Theo dõi tiến độ các module, tiếp tục bài học đang dở hoặc nhập mã lớp để tham gia khóa học mới.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <div className="rounded-xl bg-white/15 px-4 py-2 text-xs">
                <span className="block text-lg font-bold">{enrollments.length}</span>
                Khóa học đang học
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-2 text-xs">
                <span className="block text-lg font-bold">
                  {totalCompletedMods}/{totalMods}
                </span>
                Module hoàn thành
              </div>
              <div className="rounded-xl bg-white/15 px-4 py-2 text-xs">
                <span className="block text-lg font-bold">{unreadCount}</span>
                Thông báo mới
              </div>
              {isStaff(user) && (
                <Link href="/instructor" className={buttonClass("secondary", "md", "self-center")}>
                  Khu Giảng viên →
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 text-slate-800 shadow-md lg:col-span-5">
            <h2 className="mb-2 text-sm font-semibold text-slate-900">Tham gia khóa học bằng mã lớp</h2>
            <JoinCourseBox autoFocus={sp.join === "1"} />
          </div>
        </div>
      </section>

      {/* BỐ CỤC 2 CỘT ĐẦY ĐẶN */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* CỘT TRÁI: KHÓA HỌC CỦA TÔI (8 cols) */}
        <section className="space-y-4 lg:col-span-8" aria-labelledby="my-courses">
          <div className="flex items-center justify-between">
            <h2 id="my-courses" className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <BookOpen className="h-5 w-5 text-brand-700" aria-hidden /> Khóa học của tôi
            </h2>
            <Link href="/courses" className="text-xs font-semibold text-brand-700 hover:underline">
              Xem danh mục khóa học →
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <EmptyState title="Bạn chưa tham gia khóa học nào.">
              Nhập mã lớp <strong className="text-slate-700">CHITIEU</strong> ở khung phía trên để tham gia khóa học mẫu, hoặc khám phá{" "}
              <Link href="/courses" className="text-brand-700 underline">
                danh mục khóa học
              </Link>
              .
            </EmptyState>
          ) : (
            <div className="space-y-4">
              {enrollments.map((e, idx) => {
                const prog = progressList[idx];
                const continueHref = prog.next
                  ? `/learn/course/${e.course.slug}/module/${prog.next.order}`
                  : `/learn/course/${e.course.slug}`;
                return (
                  <Card key={e.id} className="card-interactive overflow-hidden">
                    <div className="relative overflow-hidden bg-slate-900 px-6 py-5 text-white">
                      <img src={SITE_IMAGES.courseCover} alt={e.course.title} className="absolute inset-0 h-full w-full object-cover opacity-35" />
                      <div className="relative flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wider text-teal-300">{e.course.subtitle ?? "Khóa học"}</p>
                          <Link href={`/learn/course/${e.course.slug}`} className="mt-0.5 block text-lg font-bold hover:underline">
                            {e.course.title}
                          </Link>
                        </div>
                        <Link href={continueHref} className={buttonClass("secondary", "sm")}>
                          {prog.next ? `Tiếp tục: Module ${prog.next.order}` : "Xem lại khóa học"}
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </Link>
                      </div>
                    </div>
                    <CardBody className="space-y-4">
                      <p className="text-sm text-slate-600">{e.course.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5" aria-hidden /> {e.course._count.modules} module
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden /> {e.course.estimatedDuration}
                        </span>
                      </div>

                      <ProgressBar percent={prog.percent} label={`Tiến độ hoàn thành (${prog.completed}/${prog.total} module)`} />

                      {/* Thanh các module truy cập nhanh */}
                      <div className="grid gap-2 pt-1 sm:grid-cols-2 xl:grid-cols-5">
                        {prog.items.map((m) =>
                          m.unlocked ? (
                            <Link
                              key={m.id}
                              href={`/learn/course/${e.course.slug}/module/${m.order}`}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                                m.status === "COMPLETED"
                                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                                  : m.status === "IN_PROGRESS"
                                    ? "border-amber-200 bg-amber-50/70 text-amber-900"
                                    : "border-slate-200 bg-slate-50/60 text-slate-700 hover:border-brand-300 hover:bg-brand-50/40"
                              }`}
                            >
                              {m.status === "COMPLETED" ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden />
                              ) : (
                                <span className="font-bold text-brand-700">M{m.order}</span>
                              )}
                              <span className="line-clamp-1 font-medium">{m.title}</span>
                            </Link>
                          ) : (
                            <div
                              key={m.id}
                              title={`Hoàn thành Module ${m.order - 1} để mở khóa`}
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-2 text-xs text-slate-400"
                            >
                              <Lock className="h-3 w-3 shrink-0" aria-hidden />
                              <span className="line-clamp-1">{m.title}</span>
                            </div>
                          ),
                        )}
                      </div>
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* CỘT PHẢI: LỊCH GOOGLE MEET + THÔNG BÁO + ÔN TẬP NHANH (4 cols) */}
        <aside className="space-y-6 lg:col-span-4">
          {upcomingMeets.length > 0 && (
            <Card className="border-brand-200 bg-brand-50/35">
              <CardBody className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-brand-950">
                  <Video className="h-4 w-4 text-brand-700" aria-hidden /> Lịch học Google Meet sắp tới
                </h2>
                <div className="space-y-2.5">
                  {upcomingMeets.map((m) => (
                    <div key={m.id} className="space-y-2 rounded-xl border border-brand-200/80 bg-white p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{m.title}</p>
                        <p className="mt-0.5 text-slate-600">
                          <strong>{formatDateTime(m.startsAt)}</strong> ({m.durationMinutes} phút)
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {m.course.title} · {m.createdBy.name}
                        </p>
                      </div>
                      <a href={m.meetUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm", "w-full")}>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Tham gia Google Meet
                      </a>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
          <Card>
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Bell className="h-4 w-4 text-brand-700" aria-hidden /> Thông báo gần đây
                </h2>
                <Link href="/learn/notifications" className="text-xs font-semibold text-brand-700 hover:underline">
                  Tất cả
                </Link>
              </div>
              {notifications.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                  Chưa có thông báo mới. Phản hồi và điểm từ giảng viên sẽ hiển thị tại đây.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <li key={n.id} className={`py-2.5 text-xs ${n.readAt ? "" : "rounded-lg bg-brand-50/60 px-2.5"}`}>
                      <p className="font-semibold text-slate-800">{n.title}</p>
                      {n.body && <p className="mt-0.5 line-clamp-2 text-slate-600">{n.body}</p>}
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{formatDateTime(n.createdAt)}</span>
                        {n.link && (
                          <Link href={n.link} className="font-semibold text-brand-700 hover:underline">
                            Mở →
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          {quickReviews.length > 0 && (
            <Card>
              <CardBody className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Gamepad2 className="h-4 w-4 text-violet-600" aria-hidden /> Lối tắt ôn tập nhanh
                </h2>
                <p className="text-xs text-slate-500">Luyện tập lại kiến thức bất cứ lúc nào với các hoạt động tương tác:</p>
                <div className="space-y-2">
                  {quickReviews.map((a) => (
                    <Link
                      key={a.id}
                      href={`/learn/activity/${a.id}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs transition hover:border-violet-300 hover:bg-violet-50/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Badge tone="violet">{ACTIVITY_TYPE_LABELS[a.type]}</Badge>
                          <span className="text-[11px] text-slate-400">Module {a.module.order}</span>
                        </div>
                        <p className="mt-1 truncate font-medium text-slate-800">{a.title}</p>
                      </div>
                      <Sparkles className="h-4 w-4 shrink-0 text-violet-500" aria-hidden />
                    </Link>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
