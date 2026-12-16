import Link from "next/link";
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Trophy,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { Badge, buttonClass, Card, CardBody } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Trung tâm Quản trị Hệ thống" };

export default async function AdminAnalyticsPage() {
  const [
    userCounts,
    courseCount,
    modules,
    enrollments,
    submissions,
    quizAttempts,
    attachmentCount,
    boardCount,
    wordCount,
    discCount,
  ] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
    prisma.course.count(),
    prisma.module.findMany({
      orderBy: [{ courseId: "asc" }, { order: "asc" }],
      select: {
        id: true,
        order: true,
        title: true,
        approvalStatus: true,
        course: { select: { title: true } },
        _count: { select: { progress: { where: { status: "COMPLETED" } } } },
      },
    }),
    prisma.enrollment.findMany({ where: { status: { not: "WITHDRAWN" } }, select: { status: true } }),
    prisma.submission.groupBy({ by: ["status"], _count: { id: true } }),
    prisma.quizAttempt.findMany({
      select: { correctCount: true, totalCount: true, activity: { select: { id: true, title: true } } },
    }),
    prisma.attachment.count(),
    prisma.boardPost.count(),
    prisma.wordEntry.count(),
    prisma.discussionPost.count(),
  ]);

  const roleMap = Object.fromEntries(userCounts.map((u) => [u.role, u._count.id]));
  const totalUsers = (roleMap.STUDENT ?? 0) + (roleMap.INSTRUCTOR ?? 0) + (roleMap.ADMIN ?? 0);
  const pendingModules = modules.filter((m) => m.approvalStatus === "PENDING_REVIEW").length;
  const approvedModules = modules.filter((m) => m.approvalStatus === "APPROVED").length;

  const subMap = Object.fromEntries(submissions.map((s) => [s.status, s._count.id]));
  const totalSubs = (subMap.DRAFT ?? 0) + (subMap.SUBMITTED ?? 0) + (subMap.RETURNED ?? 0) + (subMap.GRADED ?? 0);
  const completedEnrollments = enrollments.filter((e) => e.status === "COMPLETED").length;
  const completionRate = enrollments.length ? Math.round((completedEnrollments / enrollments.length) * 100) : 0;

  const avgQuizPct = quizAttempts.length
    ? Math.round((quizAttempts.reduce((s, q) => s + (q.totalCount ? q.correctCount / q.totalCount : 0), 0) / quizAttempts.length) * 100)
    : 0;

  // Tổng hợp điểm Quiz theo từng hoạt động
  const quizByAct = new Map<string, { title: string; count: number; pctSum: number }>();
  for (const q of quizAttempts) {
    const cur = quizByAct.get(q.activity.id) ?? { title: q.activity.title, count: 0, pctSum: 0 };
    cur.count += 1;
    cur.pctSum += q.totalCount ? (q.correctCount / q.totalCount) * 100 : 0;
    quizByAct.set(q.activity.id, cur);
  }
  const quizSummary = [...quizByAct.values()].map((v) => ({ title: v.title, count: v.count, avg: Math.round(v.pctSum / v.count) }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">Trung tâm Quản trị Hệ thống</p>
          <h1 className="text-2xl font-bold text-slate-900">Đo lường, Đánh giá & Phân tích Toàn hệ thống</h1>
          <p className="mt-1 text-sm text-slate-600">
            Giám sát toàn bộ chỉ số học tập, phê duyệt chất lượng nội dung bài giảng, quản lý người dùng và cấu hình cổng LMS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/approvals" className={buttonClass("primary", "md")}>
            Duyệt Module ({pendingModules})
          </Link>
          <Link href="/admin/settings" className={buttonClass("outline", "md")}>
            Cài đặt trang web
          </Link>
        </div>
      </div>

      {pendingModules > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden />
            <span>
              Đang có <strong>{pendingModules} module</strong> do giảng viên gửi lên đang chờ quản trị viên kiểm duyệt chất lượng trước khi xuất bản.
            </span>
          </div>
          <Link href="/admin/approvals" className={buttonClass("primary", "sm")}>
            Kiểm duyệt ngay →
          </Link>
        </div>
      )}

      {/* 6 KPI CHÍNH */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-violet-700">
              <Users className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Tổng tài khoản hệ thống</p>
              <p className="text-2xl font-bold text-slate-900">{totalUsers}</p>
              <p className="text-[11px] text-slate-500">
                {roleMap.STUDENT ?? 0} Sinh viên · {roleMap.INSTRUCTOR ?? 0} Giảng viên · {roleMap.ADMIN ?? 0} Admin
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <BookOpen className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Khóa học & Nội dung</p>
              <p className="text-2xl font-bold text-slate-900">
                {courseCount} khóa · {modules.length} module
              </p>
              <p className="text-[11px] text-slate-500">
                {approvedModules} đã duyệt · {pendingModules} chờ duyệt
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Ghi danh & Hoàn thành khóa</p>
              <p className="text-2xl font-bold text-slate-900">
                {enrollments.length} lượt ({completionRate}%)
              </p>
              <p className="text-[11px] text-slate-500">{completedEnrollments} lượt hoàn thành toàn khóa</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-sky-700">
              <ClipboardCheck className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Bài nộp & Đánh giá</p>
              <p className="text-2xl font-bold text-slate-900">{totalSubs} bài</p>
              <p className="text-[11px] text-slate-500">
                {subMap.GRADED ?? 0} đã chấm · {subMap.SUBMITTED ?? 0} chờ chấm · {subMap.RETURNED ?? 0} trả sửa
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-amber-700">
              <Trophy className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Hiệu quả ôn tập Quiz</p>
              <p className="text-2xl font-bold text-slate-900">
                {quizAttempts.length} lượt · {avgQuizPct}%
              </p>
              <p className="text-[11px] text-slate-500">Tỷ lệ trả lời đúng trung bình toàn hệ thống</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-700">
              <Activity className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Dữ liệu tương tác & tệp</p>
              <p className="text-2xl font-bold text-slate-900">{attachmentCount + boardCount + wordCount + discCount}</p>
              <p className="text-[11px] text-slate-500">
                {attachmentCount} tệp · {boardCount} bảng · {wordCount} từ khóa · {discCount} thảo luận
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* BIỂU ĐỒ PHÂN TÍCH */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <BarChart3 className="h-5 w-5 text-brand-700" aria-hidden /> Tỷ lệ hoàn thành theo từng Module
            </h2>
            <div className="space-y-3">
              {modules.map((m) => {
                const done = m._count.progress;
                const pct = enrollments.length ? Math.min(100, Math.round((done / enrollments.length) * 100)) : 0;
                return (
                  <div key={m.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-slate-800">
                        M{m.order}: {m.title}
                      </span>
                      <span className="shrink-0 font-semibold text-brand-800">
                        {done}/{enrollments.length} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <FileText className="h-5 w-5 text-violet-700" aria-hidden /> Phân bố bài nộp & Hiệu quả Quiz
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              {[
                { label: "Đã chấm", count: subMap.GRADED ?? 0, tone: "emerald" as const },
                { label: "Chờ chấm", count: subMap.SUBMITTED ?? 0, tone: "sky" as const },
                { label: "Trả sửa", count: subMap.RETURNED ?? 0, tone: "rose" as const },
                { label: "Bản nháp", count: subMap.DRAFT ?? 0, tone: "amber" as const },
              ].map((b) => (
                <div key={b.label} className="rounded-xl border border-slate-200 p-3 text-center">
                  <Badge tone={b.tone}>{b.label}</Badge>
                  <p className="mt-2 text-xl font-bold text-slate-900">{b.count}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Kết quả theo từng Quiz</p>
              {quizSummary.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có lượt làm Quiz nào.</p>
              ) : (
                <div className="space-y-2">
                  {quizSummary.map((q) => (
                    <div key={q.title} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-slate-700">{q.title}</span>
                      <span className="shrink-0 font-semibold text-violet-800">
                        {q.avg}% đúng ({q.count} lượt)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
