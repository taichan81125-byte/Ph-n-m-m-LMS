"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { reviewModuleAction } from "@/app/actions/admin";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import type { ActivityType } from "@prisma/client";
import { Alert, Badge, Button, Card, CardBody, Textarea } from "@/components/ui";
import { Markdown } from "@/components/markdown";

export function ApprovalCard({
  mod,
}: {
  mod: {
    id: string;
    order: number;
    title: string;
    summary: string;
    approvalStatus: string;
    reviewNote: string;
    readingContent: string;
    courseTitle: string;
    instructorName: string;
    objectives: string[];
    activities: Array<{ id: string; title: string; type: ActivityType; required: boolean }>;
  };
}) {
  const [note, setNote] = useState(mod.reviewNote);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function decide(decision: "APPROVED" | "REJECTED") {
    setMsg(null);
    start(async () => {
      const r = await reviewModuleAction(mod.id, decision, note);
      setMsg(r.ok ? { type: "success", text: r.message ?? "Đã xử lý." } : { type: "error", text: r.error });
    });
  }

  return (
    <Card className={mod.approvalStatus === "PENDING_REVIEW" ? "border-amber-300" : ""}>
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={mod.approvalStatus === "PENDING_REVIEW" ? "amber" : mod.approvalStatus === "APPROVED" ? "emerald" : "rose"}>
                {mod.approvalStatus === "PENDING_REVIEW" ? "Chờ phê duyệt" : mod.approvalStatus === "APPROVED" ? "Đã duyệt" : "Yêu cầu sửa"}
              </Badge>
              <span className="text-xs text-slate-500">
                {mod.courseTitle} · Module {mod.order} · Giảng viên: <strong>{mod.instructorName}</strong>
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-slate-900">{mod.title}</h2>
            {mod.summary && <p className="text-sm text-slate-600">{mod.summary}</p>}
          </div>
        </div>

        <details className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
          <summary className="cursor-pointer font-semibold text-slate-800">
            Xem trước nội dung bài học ({mod.objectives.length} mục tiêu · {mod.activities.length} hoạt động)
          </summary>
          <div className="mt-3 space-y-3 border-t border-slate-200 pt-3">
            {mod.objectives.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Mục tiêu</p>
                <ul className="mt-1 list-disc pl-5 text-xs text-slate-700">
                  {mod.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>
            )}
            {mod.activities.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Danh sách hoạt động</p>
                <ul className="mt-1 space-y-1 text-xs">
                  {mod.activities.map((a) => (
                    <li key={a.id} className="flex items-center gap-2">
                      <Badge tone="brand">{ACTIVITY_TYPE_LABELS[a.type]}</Badge>
                      <span>{a.title}</span>
                      {a.required && <Badge tone="slate">Bắt buộc</Badge>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {mod.readingContent && (
              <div className="max-h-64 overflow-y-auto rounded-lg bg-white p-3 ring-1 ring-slate-200">
                <Markdown>{mod.readingContent}</Markdown>
              </div>
            )}
          </div>
        </details>

        {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

        <div className="space-y-2">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ghi chú kiểm duyệt gửi giảng viên (bắt buộc nếu yêu cầu chỉnh sửa)..."
            className="min-h-[68px]"
          />
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending} onClick={() => decide("APPROVED")}>
              <CheckCircle2 className="h-4 w-4" aria-hidden /> Phê duyệt & Xuất bản cho sinh viên
            </Button>
            <Button variant="danger" disabled={pending} onClick={() => decide("REJECTED")}>
              <XCircle className="h-4 w-4" aria-hidden /> Yêu cầu giảng viên chỉnh sửa
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
