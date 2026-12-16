import Link from "next/link";
import type { SubmissionStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { buttonClass, Card, CardBody, EmptyState } from "@/components/ui";
import { SubmissionStatusBadge } from "@/components/status";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Danh sách bài nộp" };

const PAGE_SIZE = 20;

export default async function InstructorSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string; moduleId?: string; status?: string; page?: string }>;
}) {
  const user = await requireStaff();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const courses = await prisma.course.findMany({
    where: user.role === "ADMIN" ? {} : { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { modules: { orderBy: { order: "asc" }, select: { id: true, order: true, title: true } } },
  });
  const allowedCourseIds = courses.map((c) => c.id);
  const selectedCourseId = sp.courseId && allowedCourseIds.includes(sp.courseId) ? sp.courseId : undefined;
  const selectedStatus = ["DRAFT", "SUBMITTED", "RETURNED", "GRADED"].includes(sp.status ?? "") ? (sp.status as SubmissionStatus) : undefined;

  const where = {
    ...(selectedStatus ? { status: selectedStatus } : {}),
    activity: {
      category: "CORE" as const,
      ...(sp.moduleId ? { moduleId: sp.moduleId } : {}),
      module: { courseId: selectedCourseId ? selectedCourseId : { in: allowedCourseIds } },
    },
  };

  const [total, items] = await Promise.all([
    prisma.submission.count({ where }),
    prisma.submission.findMany({
      where,
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { name: true, email: true } },
        activity: { select: { id: true, title: true, module: { select: { order: true, title: true, course: { select: { title: true } } } } } },
        feedback: { orderBy: { createdAt: "desc" }, take: 1, select: { score: true } },
      },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bài nộp & Phản hồi</h1>
        <p className="text-sm text-slate-600">Lọc theo khóa học, module hoặc trạng thái để chấm và gửi phản hồi cho sinh viên.</p>
      </div>

      <Card>
        <CardBody>
          <form method="GET" className="grid gap-3 sm:grid-cols-4">
            <select name="courseId" defaultValue={selectedCourseId ?? ""} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Tất cả khóa học</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <select name="moduleId" defaultValue={sp.moduleId ?? ""} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Tất cả module</option>
              {courses.flatMap((c) =>
                c.modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    M{m.order}: {m.title}
                  </option>
                )),
              )}
            </select>
            <select name="status" defaultValue={selectedStatus ?? ""} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Mọi trạng thái</option>
              <option value="SUBMITTED">Đã nộp (chờ chấm)</option>
              <option value="RETURNED">Đã trả bài</option>
              <option value="GRADED">Đã chấm</option>
              <option value="DRAFT">Bản nháp</option>
            </select>
            <button type="submit" className={buttonClass("primary", "md")}>
              Lọc danh sách
            </button>
          </form>
        </CardBody>
      </Card>

      {items.length === 0 ? (
        <EmptyState title="Không có bài nộp nào phù hợp bộ lọc." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs text-slate-600">
                  <th className="border-b border-slate-200 px-4 py-3">Sinh viên</th>
                  <th className="border-b border-slate-200 px-4 py-3">Module / Hoạt động</th>
                  <th className="border-b border-slate-200 px-4 py-3">Trạng thái</th>
                  <th className="border-b border-slate-200 px-4 py-3">Điểm</th>
                  <th className="border-b border-slate-200 px-4 py-3">Cập nhật</th>
                  <th className="border-b border-slate-200 px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{s.user.name}</p>
                      <p className="text-xs text-slate-500">{s.user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-slate-500">Module {s.activity.module.order}</p>
                      <p className="font-medium text-slate-800">{s.activity.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <SubmissionStatusBadge status={s.status} />
                    </td>
                    <td className="px-4 py-3 font-medium">{s.feedback[0]?.score ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(s.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/instructor/submissions/${s.id}`} className={buttonClass("secondary", "sm")}>
                        Xem & chấm
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
              <span>
                Trang {page}/{totalPages} (tổng {total} bài)
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/instructor/submissions?${new URLSearchParams({ ...(selectedCourseId ? { courseId: selectedCourseId } : {}), ...(sp.moduleId ? { moduleId: sp.moduleId } : {}), ...(selectedStatus ? { status: selectedStatus } : {}), page: String(page - 1) }).toString()}`}
                    className={buttonClass("outline", "sm")}
                  >
                    ← Trước
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/instructor/submissions?${new URLSearchParams({ ...(selectedCourseId ? { courseId: selectedCourseId } : {}), ...(sp.moduleId ? { moduleId: sp.moduleId } : {}), ...(selectedStatus ? { status: selectedStatus } : {}), page: String(page + 1) }).toString()}`}
                    className={buttonClass("outline", "sm")}
                  >
                    Sau →
                  </Link>
                )}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
