import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardCheck, Clock, FileUp, Plus, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { Badge, buttonClass, Card, CardBody, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý Giảng dạy" };

const APPROVAL_BADGE = {
  APPROVED: { tone: "emerald" as const, label: "Đã duyệt" },
  PENDING_REVIEW: { tone: "amber" as const, label: "Chờ quản trị duyệt" },
  REJECTED: { tone: "rose" as const, label: "Cần chỉnh sửa" },
  DRAFT: { tone: "slate" as const, label: "Bản nháp" },
};

export default async function InstructorDashboardPage() {
  const user = await requireStaff();
  const courseWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };

  const courses = await prisma.course.findMany({
    where: courseWhere,
    orderBy: { createdAt: "desc" },
    include: {
      modules: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          order: true,
          title: true,
          approvalStatus: true,
          _count: { select: { progress: { where: { status: "COMPLETED" } } } },
        },
      },
      _count: {
        select: { enrollments: { where: { status: { not: "WITHDRAWN" } } } },
      },
    },
  });

  const courseIds = courses.map((c) => c.id);
  const [pendingSubs, pendingCount, totalStudents] = await Promise.all([
    prisma.submission.findMany({
      where: {
        status: "SUBMITTED",
        activity: { category: "CORE", module: { courseId: { in: courseIds } } },
      },
      orderBy: { submittedAt: "desc" },
      take: 8,
      include: {
        user: { select: { name: true, email: true } },
        activity: { select: { title: true, module: { select: { order: true } } } },
        _count: { select: { attachments: true } },
      },
    }),
    prisma.submission.count({
      where: {
        status: "SUBMITTED",
        activity: { category: "CORE", module: { courseId: { in: courseIds } } },
      },
    }),
    prisma.enrollment.count({ where: { courseId: { in: courseIds }, status: { not: "WITHDRAWN" } } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Không gian Quản lý Giảng viên</p>
          <h1 className="text-2xl font-bold text-slate-900">Xin chào, {user.name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tạo bài học từ file Word (AI phân tích), giao bài tập có hạn nộp, chấm bài theo Rubric và phản hồi trực tiếp cho sinh viên.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/instructor/assignments" className={buttonClass("secondary", "md")}>
            <FileUp className="h-4 w-4" aria-hidden /> Giao bài tập
          </Link>
          <Link href="/instructor/courses/new" className={buttonClass("primary", "md")}>
            <Plus className="h-4 w-4" aria-hidden /> Tạo khóa học mới
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <BookOpen className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Khóa học phụ trách</p>
              <p className="text-2xl font-bold text-slate-900">{courses.length}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-50 text-sky-700">
              <Users className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-500">Sinh viên ghi danh</p>
              <p className="text-2xl font-bold text-slate-900">{totalStudents}</p>
            </div>
          </CardBody>
        </Card>
        <Card className={pendingCount > 0 ? "border-amber-300 bg-amber-50/40" : ""}>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-100 text-amber-800">
              <ClipboardCheck className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-xs text-slate-600">Bài nộp đang chờ chấm</p>
              <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* DANH SÁCH BÀI CHỜ CHẤM NGAY TẠI DASHBOARD */}
      <Card>
        <CardBody className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <ClipboardCheck className="h-5 w-5 text-brand-700" aria-hidden /> Bài nộp của sinh viên đang chờ chấm ({pendingCount})
            </h2>
            <Link href="/instructor/submissions" className="text-xs font-semibold text-brand-700 hover:underline">
              Xem tất cả bài nộp →
            </Link>
          </div>
          {pendingSubs.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Hiện chưa có bài nộp mới nào đang chờ chấm.</p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {pendingSubs.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-slate-50">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {s.user.name} <span className="text-xs font-normal text-slate-500">({s.user.email})</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      Module {s.activity.module.order} · <strong>{s.activity.title}</strong>
                      {s._count.attachments > 0 && ` · ${s._count.attachments} tệp đính kèm`}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" aria-hidden /> Nộp lúc {formatDateTime(s.submittedAt)}
                    </p>
                  </div>
                  <Link href={`/instructor/submissions/${s.id}`} className={buttonClass("primary", "sm")}>
                    Chấm bài ngay <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {courses.length === 0 ? (
        <EmptyState title="Bạn chưa có khóa học nào.">
          Bấm “Tạo khóa học mới” để bắt đầu xây dựng khóa học và tải bài giảng Word lên.
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {courses.map((c) => {
            const stuCount = c._count.enrollments;
            return (
              <Card key={c.id}>
                <CardBody className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-slate-900">{c.title}</h2>
                        <Badge tone={c.status === "PUBLISHED" ? "emerald" : c.status === "DRAFT" ? "amber" : "slate"}>{c.status}</Badge>
                        <Badge tone="brand">Mã lớp: {c.joinCode}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {stuCount} sinh viên · {c.modules.length} module
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/instructor/courses/${c.id}`} className={buttonClass("primary", "sm")}>
                        Quản lý & thêm module từ Word
                      </Link>
                      <Link href={`/instructor/submissions?courseId=${c.id}`} className={buttonClass("outline", "sm")}>
                        Bài nộp lớp này
                      </Link>
                    </div>
                  </div>
                  {c.modules.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                      {c.modules.map((m) => {
                        const done = m._count.progress;
                        const pct = stuCount > 0 ? Math.round((done / stuCount) * 100) : 0;
                        const badge = APPROVAL_BADGE[m.approvalStatus];
                        return (
                          <Link
                            key={m.id}
                            href={`/instructor/modules/${m.id}`}
                            className="rounded-xl border border-slate-200 p-3 text-xs transition hover:border-brand-400 hover:bg-brand-50/40"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <p className="font-semibold text-slate-800">Module {m.order}</p>
                              <Badge tone={badge.tone}>{badge.label}</Badge>
                            </div>
                            <p className="mt-1 line-clamp-1 text-slate-500">{m.title}</p>
                            <p className="mt-2 font-medium text-brand-700">
                              Hoàn thành: {done}/{stuCount} ({pct}%)
                            </p>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
