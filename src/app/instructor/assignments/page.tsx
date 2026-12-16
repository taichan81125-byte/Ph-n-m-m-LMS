import Link from "next/link";
import { CalendarClock, FileText } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { Badge, buttonClass, Card, CardBody, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { AssignmentCreator } from "./assignment-creator";

export const dynamic = "force-dynamic";
export const metadata = { title: "Giao bài tập & Hạn nộp" };

export default async function InstructorAssignmentsPage() {
  const user = await requireStaff();
  const courseWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };

  const courses = await prisma.course.findMany({
    where: courseWhere,
    orderBy: { createdAt: "asc" },
    include: {
      modules: {
        orderBy: { order: "asc" },
        select: { id: true, order: true, title: true },
      },
    },
  });

  const moduleOptions = courses.flatMap((c) =>
    c.modules.map((m) => ({ id: m.id, label: `${c.title} — Module ${m.order}: ${m.title}` })),
  );

  const assignments = await prisma.activity.findMany({
    where: {
      type: "ASSIGNMENT",
      module: { course: courseWhere },
    },
    orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
    include: {
      module: { select: { order: true, title: true, course: { select: { title: true } } } },
      _count: { select: { submissions: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Giao bài tập & Quản lý hạn nộp</h1>
        <p className="text-sm text-slate-600">
          Giao bài tập đính kèm tệp (Word, PDF, Excel, PowerPoint, ảnh) kèm hạn nộp cho từng module và theo dõi lượt nộp của sinh viên.
        </p>
      </div>

      {moduleOptions.length > 0 ? (
        <AssignmentCreator modules={moduleOptions} />
      ) : (
        <EmptyState title="Hãy tạo khóa học và module trước khi giao bài tập." />
      )}

      <Card>
        <CardBody className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Danh sách bài tập nộp tệp đã giao ({assignments.length})</h2>
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có bài tập nộp tệp nào.</p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {assignments.map((a) => {
                const overdue = a.dueAt && new Date() > a.dueAt;
                return (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <FileText className="h-4 w-4 text-brand-700" aria-hidden />
                        <span className="font-semibold text-slate-900">{a.title}</span>
                        {a.required ? <Badge tone="brand">Bắt buộc</Badge> : <Badge tone="slate">Tùy chọn</Badge>}
                        <Badge tone="sky">{a._count.submissions} bài nộp</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {a.module.course.title} · Module {a.module.order}: {a.module.title}
                      </p>
                      <p className={`flex items-center gap-1 text-xs ${overdue ? "font-semibold text-rose-600" : "text-slate-600"}`}>
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden />
                        Hạn nộp: {a.dueAt ? formatDateTime(a.dueAt) : "Không giới hạn"} {overdue && "(Đã quá hạn)"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/instructor/activities/${a.id}`} className={buttonClass("outline", "sm")}>
                        Sửa hạn nộp / đề bài
                      </Link>
                      <Link href={`/instructor/submissions?moduleId=${a.moduleId}`} className={buttonClass("secondary", "sm")}>
                        Xem & chấm bài
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
