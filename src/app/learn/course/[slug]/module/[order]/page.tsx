import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Circle,
  Clock,
  Gamepad2,
  GraduationCap,
  Lock,
  MessagesSquare,
  NotebookPen,
  Target,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { requireCourseAccess, requireUser } from "@/lib/permissions";
import { getModuleChecklist } from "@/lib/progress";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { getModuleBanner } from "@/lib/media";
import { Badge, buttonClass, Card, CardBody, SectionTitle } from "@/components/ui";
import { ModuleStatusBadge, ProgressBar, SubmissionStatusBadge } from "@/components/status";
import { formatDateTime } from "@/lib/utils";
import { ModuleReadingStepper } from "./module-reading-stepper";
import { ModuleStudyNotes } from "./module-study-notes";
import { ModuleDiscussion, type DiscussionItem } from "./module-discussion";

export const dynamic = "force-dynamic";

export default async function ModulePage({ params }: { params: Promise<{ slug: string; order: string }> }) {
  const { slug, order: orderStr } = await params;
  const order = Number(orderStr);
  if (!Number.isInteger(order) || order < 1) notFound();

  const user = await requireUser();
  const course = await prisma.course.findUnique({
    where: { slug },
    select: { id: true, slug: true, title: true, audience: true, ownerId: true, status: true },
  });
  if (!course) notFound();
  const access = await requireCourseAccess(user, course.id);

  const mod = await prisma.module.findUnique({
    where: { courseId_order: { courseId: course.id, order } },
    include: {
      activities: {
        where: access.manage ? {} : { isPublished: true },
        orderBy: { order: "asc" },
      },
    },
  });
  if (!mod || (!access.manage && (!mod.isPublished || mod.approvalStatus !== "APPROVED"))) notFound();

  const siblings = await prisma.module.findMany({
    where: { courseId: course.id, ...(access.manage ? {} : { isPublished: true, approvalStatus: "APPROVED" }) },
    orderBy: { order: "asc" },
    select: { id: true, order: true, title: true },
  });
  const idx = siblings.findIndex((s) => s.order === mod.order);
  const prevMod = idx > 0 ? siblings[idx - 1] : null;
  const nextMod = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

  // Kiểm tra điều kiện mở khóa tuần tự cho sinh viên (phải hoàn thành module trước)
  if (!access.manage && prevMod) {
    const prevCheck = await getModuleChecklist(user.id, prevMod.id);
    if (prevCheck && !prevCheck.allDone) {
      return (
        <div className="mx-auto max-w-2xl space-y-6 py-8">
          <Link href={`/learn/course/${course.slug}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
            <ChevronLeft className="h-4 w-4" aria-hidden /> {course.title}
          </Link>
          <Card className="border-amber-200">
            <CardBody className="space-y-4 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-800">
                  <Lock className="h-6 w-6" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Chưa mở khóa</p>
                  <h1 className="text-xl font-bold text-slate-900">
                    Module {String(mod.order).padStart(2, "0")}: {mod.title}
                  </h1>
                </div>
              </div>
              <p className="text-sm text-slate-600">
                Để đảm bảo tiến trình học tập, bạn cần hoàn thành các mục tiêu bắt buộc của{" "}
                <strong>
                  Module {prevCheck.order}: {prevCheck.title}
                </strong>{" "}
                trước khi chuyển sang bài học này:
              </p>
              <ul className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                {prevCheck.needsRead && (
                  <li className="flex items-center gap-2">
                    {prevCheck.readDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                    ) : (
                      <Circle className="h-4 w-4 text-amber-600" aria-hidden />
                    )}
                    <span className={prevCheck.readDone ? "text-slate-500 line-through" : "font-medium text-slate-800"}>
                      Đọc tài liệu Module {prevCheck.order} và bấm “Tôi đã đọc xong tài liệu”
                    </span>
                  </li>
                )}
                {prevCheck.requiredActivities.map((a) => (
                  <li key={a.id} className="flex items-center gap-2">
                    {a.done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                    ) : (
                      <Circle className="h-4 w-4 text-amber-600" aria-hidden />
                    )}
                    <span className={a.done ? "text-slate-500 line-through" : "font-medium text-slate-800"}>
                      Hoàn thành và nộp bài bắt buộc: {a.title}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href={`/learn/course/${course.slug}/module/${prevMod.order}`} className={buttonClass("primary", "md")}>
                <ArrowLeft className="h-4 w-4" aria-hidden /> Quay lại hoàn thành Module {prevMod.order}
              </Link>
            </CardBody>
          </Card>
        </div>
      );
    }
  }

  const [submissions, progress, checklist, rawPosts] = await Promise.all([
    prisma.submission.findMany({
      where: { userId: user.id, activityId: { in: mod.activities.map((a) => a.id) } },
      select: { id: true, activityId: true, status: true },
    }),
    access.enrollment
      ? prisma.moduleProgress.findUnique({
          where: { enrollmentId_moduleId: { enrollmentId: access.enrollment.id, moduleId: mod.id } },
        })
      : Promise.resolve(null),
    access.manage ? Promise.resolve(null) : getModuleChecklist(user.id, mod.id),
    mod.discussionEnabled
      ? prisma.discussionPost.findMany({
          where: { moduleId: mod.id, parentId: null, ...(access.manage ? {} : { isHidden: false }) },
          orderBy: { createdAt: "desc" },
          include: {
            author: { select: { name: true, role: true } },
            replies: {
              where: access.manage ? {} : { isHidden: false },
              orderBy: { createdAt: "asc" },
              include: { author: { select: { name: true, role: true } } },
            },
          },
          take: 50,
        })
      : Promise.resolve([]),
  ]);

  const subByAct = new Map(submissions.map((s) => [s.activityId, s]));
  const coreActivities = mod.activities.filter((a) => a.category === "CORE");
  const reviewActivities = mod.activities.filter((a) => a.category === "REVIEW");
  const objectives = (mod.objectives as string[]) ?? [];
  const criteria = (mod.completionCriteria as string[]) ?? [];

  const formatName = (name: string, isAnonymous: boolean) => {
    if (!isAnonymous) return name;
    return access.manage ? `Ẩn danh (${name})` : "Bạn học ẩn danh";
  };

  const posts: DiscussionItem[] = rawPosts.map((p) => ({
    id: p.id,
    body: p.body,
    isAnonymous: p.isAnonymous,
    isHidden: p.isHidden,
    createdAt: p.createdAt.toISOString(),
    authorName: formatName(p.author.name, p.isAnonymous),
    authorRole: p.author.role,
    replies: p.replies.map((r) => ({
      id: r.id,
      body: r.body,
      isAnonymous: r.isAnonymous,
      isHidden: r.isHidden,
      createdAt: r.createdAt.toISOString(),
      authorName: formatName(r.author.name, r.isAnonymous),
      authorRole: r.author.role,
    })),
  }));

  const canGoNext = access.manage || !!checklist?.allDone;
  const totalTasks = (checklist?.needsRead ? 1 : 0) + (checklist?.requiredActivities.length ?? 0);
  const doneTasks =
    (checklist?.needsRead && checklist.readDone ? 1 : 0) + (checklist?.requiredActivities.filter((a) => a.done).length ?? 0);
  const modPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/learn/course/${course.slug}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
          <ChevronLeft className="h-4 w-4" aria-hidden /> {course.title}
        </Link>
        {access.manage && (
          <Link href={`/instructor/modules/${mod.id}`} className={buttonClass("secondary", "sm")}>
            Chỉnh sửa module
          </Link>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="relative h-36 bg-slate-900 sm:h-44">
          <img src={getModuleBanner(mod.order).src} alt={getModuleBanner(mod.order).alt} className="h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 text-white sm:left-6 sm:right-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-500/30 px-2.5 py-0.5 text-xs font-semibold text-teal-100 ring-1 ring-teal-300/30">
                Module {String(mod.order).padStart(2, "0")}
              </span>
              {!access.manage && <ModuleStatusBadge status={progress?.status ?? "NOT_STARTED"} />}
              <span className="flex items-center gap-1 text-xs text-slate-200">
                <Clock className="h-3.5 w-3.5" aria-hidden /> {mod.durationLabel || `${mod.estimatedMinutes} phút`}
              </span>
            </div>
            <h1 className="mt-1.5 text-xl font-bold sm:text-2xl">{mod.title}</h1>
          </div>
        </div>
        <CardBody className="space-y-3 py-3.5">
          {!access.manage && totalTasks > 0 && (
            <ProgressBar
              percent={modPct}
              label={`Tiến trình bắt buộc của Module ${mod.order} (${doneTasks}/${totalTasks} nhiệm vụ)`}
            />
          )}
          <nav aria-label="Lộ trình trong module" className="flex flex-wrap gap-1.5 text-xs">
            {[
              { href: "#sec-obj", label: "1. Mục tiêu" },
              { href: "#sec-read", label: "2. Tài liệu đọc" },
              { href: "#sec-core", label: "3. Bài tập thực hành" },
              { href: "#sec-review", label: "4. Ôn tập tương tác" },
              { href: "#sec-disc", label: "5. Thảo luận" },
            ].map((step) => (
              <a
                key={step.href}
                href={step.href}
                className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
              >
                {step.label}
              </a>
            ))}
          </nav>
        </CardBody>
      </Card>

      {objectives.length > 0 && (
        <Card id="sec-obj" className="scroll-mt-20">
          <CardBody>
            <SectionTitle icon={<Target className="h-5 w-5 text-brand-700" aria-hidden />}>Mục tiêu học tập</SectionTitle>
            <ul className="space-y-2 text-sm text-slate-700">
              {objectives.map((o) => (
                <li key={o} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {mod.readingContent && (
        <Card id="sec-read" className="scroll-mt-20">
          <CardBody>
            <SectionTitle icon={<BookOpen className="h-5 w-5 text-brand-700" aria-hidden />}>
              {mod.readingTitle || "Tài liệu đọc"}
            </SectionTitle>
            <ModuleReadingStepper
              moduleId={mod.id}
              moduleOrder={mod.order}
              readingContent={mod.readingContent}
              caseContent={mod.caseContent}
              alreadyRead={!!progress?.readAt}
              isStaff={access.manage}
            />
          </CardBody>
        </Card>
      )}

      {!access.manage && <ModuleStudyNotes moduleId={mod.id} moduleTitle={`Module ${mod.order}: ${mod.title}`} />}

      <Card id="sec-core" className="scroll-mt-20">
        <CardBody>
          <SectionTitle icon={<NotebookPen className="h-5 w-5 text-brand-700" aria-hidden />}>Hoạt động thực hành & bài nộp</SectionTitle>
          {coreActivities.length === 0 ? (
            <p className="text-sm text-slate-500">Module này chưa có hoạt động thực hành.</p>
          ) : (
            <div className="space-y-3">
              {coreActivities.map((a) => {
                const sub = subByAct.get(a.id);
                return (
                  <div key={a.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{a.title}</h3>
                        <Badge tone="slate">{ACTIVITY_TYPE_LABELS[a.type]}</Badge>
                        {a.required ? <Badge tone="brand">Bắt buộc</Badge> : <Badge tone="slate">Tùy chọn</Badge>}
                        {!access.manage && <SubmissionStatusBadge status={sub?.status} />}
                      </div>
                      <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                        {a.estimatedMinutes && <span>Thời gian dự kiến: {a.estimatedMinutes} phút</span>}
                        {a.dueAt && (
                          <span className={new Date() > a.dueAt ? "font-semibold text-rose-600" : "font-medium text-amber-700"}>
                            Hạn nộp: {formatDateTime(a.dueAt)} {new Date() > a.dueAt ? "(Đã quá hạn)" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sub && !access.manage && (
                        <Link href={`/learn/submissions/${sub.id}`} className={buttonClass("outline", "sm")}>
                          Xem bài nộp
                        </Link>
                      )}
                      <Link href={`/learn/activity/${a.id}`} className={buttonClass("primary", "sm")}>
                        {sub ? "Mở lại" : "Thực hiện"} <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Thu gọn tiêu chí đánh giá & hỗ trợ thành mục mở rộng gọn gàng */}
          {(mod.deliverables || criteria.length > 0 || mod.supportNotes) && (
            <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-800">
                <span>Xem tiêu chí đánh giá & hướng dẫn hỗ trợ</span>
                <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden />
              </summary>
              <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs leading-5">
                {mod.deliverables && (
                  <p>
                    <strong>Sản phẩm cần nộp:</strong> {mod.deliverables}
                  </p>
                )}
                {criteria.length > 0 && (
                  <ul className="list-disc space-y-1 pl-5">
                    {criteria.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                )}
                {mod.supportNotes && (
                  <p>
                    <strong>Phản hồi & hỗ trợ:</strong> {mod.supportNotes}
                  </p>
                )}
              </div>
            </details>
          )}
        </CardBody>
      </Card>

      {reviewActivities.length > 0 && (
        <Card id="sec-review" className="scroll-mt-20">
          <CardBody>
            <SectionTitle icon={<Gamepad2 className="h-5 w-5 text-violet-600" aria-hidden />}>Hoạt động ôn tập & tương tác</SectionTitle>
            <p className="mb-3 text-sm text-slate-600">Ôn lại kiến thức qua quiz, thẻ ghi nhớ, trò chơi ghép cặp, bảng cộng tác và đám mây từ.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {reviewActivities.map((a) => {
                const sub = subByAct.get(a.id);
                return (
                  <div key={a.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="violet">{ACTIVITY_TYPE_LABELS[a.type]}</Badge>
                        {sub && !access.manage && <Badge tone="emerald">Đã tham gia</Badge>}
                      </div>
                      <h3 className="mt-2 font-semibold text-slate-900">{a.title}</h3>
                    </div>
                    <Link href={`/learn/activity/${a.id}`} className={buttonClass("secondary", "sm", "w-full")}>
                      Mở hoạt động <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}

      {access.manage && (mod.instructorNotes || mod.lmsNotes) && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardBody className="space-y-2 text-sm text-amber-950">
            <h2 className="flex items-center gap-2 font-semibold">
              <GraduationCap className="h-5 w-5" aria-hidden /> Ghi chú dành riêng cho giảng viên
            </h2>
            {mod.instructorNotes && <p>{mod.instructorNotes}</p>}
            {mod.lmsNotes && (
              <p className="text-xs text-amber-900">
                <strong>Cách tổ chức trên LMS:</strong> {mod.lmsNotes}
              </p>
            )}
          </CardBody>
        </Card>
      )}

      {mod.discussionEnabled && (
        <Card id="sec-disc" className="scroll-mt-20">
          <CardBody>
            <SectionTitle icon={<MessagesSquare className="h-5 w-5 text-brand-700" aria-hidden />}>Thảo luận Module {mod.order}</SectionTitle>
            <ModuleDiscussion moduleId={mod.id} posts={posts} canModerate={access.manage} />
          </CardBody>
        </Card>
      )}

      {/* Điều kiện mở khóa & Điều hướng sang module tiếp theo */}
      {!access.manage && nextMod && checklist && (
        <Card className={checklist.allDone ? "border-emerald-200 bg-emerald-50/40" : "border-amber-200 bg-amber-50/40"}>
          <CardBody className="space-y-3">
            <p className="text-sm font-semibold text-slate-900">
              {checklist.allDone
                ? `Bạn đã hoàn thành Module ${mod.order} và mở khóa Module ${nextMod.order}!`
                : `Điều kiện để mở khóa Module ${nextMod.order}: ${nextMod.title}`}
            </p>
            <ul className="space-y-1.5 text-xs">
              {checklist.needsRead && (
                <li className="flex items-center gap-2">
                  {checklist.readDone ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                  ) : (
                    <Circle className="h-4 w-4 text-amber-600" aria-hidden />
                  )}
                  <span className={checklist.readDone ? "text-emerald-800" : "text-slate-700"}>
                    Xác nhận đã đọc tài liệu Module {mod.order}
                  </span>
                </li>
              )}
              {checklist.requiredActivities.map((a) => (
                <li key={a.id} className="flex items-center gap-2">
                  {a.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                  ) : (
                    <Circle className="h-4 w-4 text-amber-600" aria-hidden />
                  )}
                  <Link href={`/learn/activity/${a.id}`} className={a.done ? "text-emerald-800" : "font-medium text-brand-700 underline"}>
                    Hoàn thành bài tập bắt buộc: {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4" aria-label="Chuyển module">
        {prevMod ? (
          <Link href={`/learn/course/${course.slug}/module/${prevMod.order}`} className={buttonClass("outline", "md")}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> Module {prevMod.order}
          </Link>
        ) : (
          <span />
        )}
        {nextMod ? (
          canGoNext ? (
            <Link href={`/learn/course/${course.slug}/module/${nextMod.order}`} className={buttonClass("primary", "md")}>
              Sang Module {nextMod.order} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-lg bg-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600">
              <Lock className="h-4 w-4" aria-hidden /> Hoàn thành điều kiện trên để sang Module {nextMod.order}
            </span>
          )
        ) : (
          <Link href={`/learn/course/${course.slug}`} className={buttonClass("secondary", "md")}>
            Về trang khóa học
          </Link>
        )}
      </nav>
    </div>
  );
}
