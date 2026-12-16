import { prisma } from "@/lib/db";
import { EmptyState } from "@/components/ui";
import { ApprovalCard } from "./approval-card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kiểm duyệt nội dung Module" };

export default async function AdminApprovalsPage() {
  const modules = await prisma.module.findMany({
    orderBy: [{ updatedAt: "desc" }],
    include: {
      course: { select: { title: true, owner: { select: { name: true } } } },
      activities: { orderBy: { order: "asc" }, select: { id: true, title: true, type: true, required: true } },
    },
  });

  const pending = modules.filter((m) => m.approvalStatus === "PENDING_REVIEW");
  const others = modules.filter((m) => m.approvalStatus !== "PENDING_REVIEW");

  const toProp = (m: (typeof modules)[number]) => ({
    id: m.id,
    order: m.order,
    title: m.title,
    summary: m.summary,
    approvalStatus: m.approvalStatus,
    reviewNote: m.reviewNote,
    readingContent: m.readingContent,
    courseTitle: m.course.title,
    instructorName: m.course.owner.name,
    objectives: (m.objectives as string[]) ?? [],
    activities: m.activities,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Kiểm duyệt nội dung Module từ Giảng viên</h1>
        <p className="text-sm text-slate-600">
          Mọi module mới giảng viên đẩy lên sẽ nằm tại mục Chờ duyệt. Chỉ khi Quản trị viên phê duyệt, nội dung mới được xuất bản cho sinh viên học tập.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-amber-900">Đang chờ phê duyệt ({pending.length})</h2>
        {pending.length === 0 ? (
          <EmptyState title="Không có module nào đang chờ duyệt.">
            Khi giảng viên tải bài giảng Word hoặc tạo module mới, yêu cầu duyệt sẽ xuất hiện ngay tại đây.
          </EmptyState>
        ) : (
          pending.map((m) => <ApprovalCard key={m.id} mod={toProp(m)} />)
        )}
      </section>

      {others.length > 0 && (
        <section className="space-y-3 pt-4">
          <h2 className="text-lg font-semibold text-slate-800">Tất cả module khác ({others.length})</h2>
          {others.map((m) => (
            <ApprovalCard key={m.id} mod={toProp(m)} />
          ))}
        </section>
      )}
    </div>
  );
}
