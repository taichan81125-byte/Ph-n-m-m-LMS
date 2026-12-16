"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Copy, Edit, Trash2 } from "lucide-react";
import { adminCloneCourseAction, adminDeleteCourseAction } from "@/app/actions/admin";
import { Alert, Badge, Button, buttonClass, Card } from "@/components/ui";

export function AdminCoursesPanel({
  courses,
}: {
  courses: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    joinCode: string;
    ownerName: string;
    moduleCount: number;
    studentCount: number;
  }>;
}) {
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-4">
      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs text-slate-600">
                <th className="border-b border-slate-200 px-4 py-3">Khóa học</th>
                <th className="border-b border-slate-200 px-4 py-3">Giảng viên</th>
                <th className="border-b border-slate-200 px-4 py-3">Mã lớp & Trạng thái</th>
                <th className="border-b border-slate-200 px-4 py-3 text-center">Quy mô</th>
                <th className="border-b border-slate-200 px-4 py-3 text-right">Quản trị toàn quyền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{c.title}</p>
                    <p className="text-xs text-slate-500">/{c.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{c.ownerName}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="brand">{c.joinCode}</Badge>
                      <Badge tone={c.status === "PUBLISHED" ? "emerald" : c.status === "DRAFT" ? "amber" : "slate"}>{c.status}</Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-slate-600">
                    {c.moduleCount} module · {c.studentCount} sinh viên
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/instructor/courses/${c.id}`} className={buttonClass("outline", "sm")}>
                        <Edit className="h-3.5 w-3.5" aria-hidden /> Sửa
                      </Link>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={pending}
                        onClick={() => {
                          setMsg(null);
                          start(async () => {
                            const r = await adminCloneCourseAction(c.id);
                            setMsg(r.ok ? { type: "success", text: r.message ?? "Đã sao chép." } : { type: "error", text: r.error });
                          });
                        }}
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden /> Sao chép
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm(`Xóa vĩnh viễn khóa học “${c.title}” và toàn bộ bài nộp liên quan?`)) return;
                          setMsg(null);
                          start(async () => {
                            const r = await adminDeleteCourseAction(c.id);
                            setMsg(r.ok ? { type: "success", text: r.message ?? "Đã xóa." } : { type: "error", text: r.error });
                          });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden /> Xóa
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
