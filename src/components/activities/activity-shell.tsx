"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { RotateCcw, Save, Send } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import { saveSubmissionAction, withdrawSubmissionAction } from "@/app/actions/learn";
import { Alert, Button } from "@/components/ui";
import { PrivacyNotice, SubmissionStatusBadge } from "@/components/status";

export function ActivityShell<T>({
  activityId,
  initialStatus,
  submissionId,
  value,
  onRestoreDraft,
  dirty,
  onSaved,
  canWithdraw,
  readOnly,
  latestFeedbackComment,
  children,
}: {
  activityId: string;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  value: T;
  onRestoreDraft?: (draft: T) => void;
  dirty: boolean;
  onSaved: (status: SubmissionStatus) => void;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const [subId, setSubId] = useState<string | null>(submissionId);
  const [msg, setMsg] = useState<{ type: "error" | "success" | "info"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const storageKey = `ued-draft:${activityId}`;

  // Tự lưu bản nháp vào localStorage khi có thay đổi
  useEffect(() => {
    if (!dirty || readOnly) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  }, [dirty, readOnly, storageKey, value]);

  // Cảnh báo khi rời trang có thay đổi chưa lưu
  useEffect(() => {
    if (!dirty || readOnly) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, readOnly]);

  // Khôi phục bản nháp cục bộ nếu người học chưa có bài nộp trên server
  useEffect(() => {
    if (initialStatus || !onRestoreDraft) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        onRestoreDraft(JSON.parse(raw) as T);
        setMsg({ type: "info", text: "Đã khôi phục bản nháp chưa lưu gần nhất từ trình duyệt." });
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save(mode: "DRAFT" | "SUBMIT") {
    setMsg(null);
    start(async () => {
      const res = await saveSubmissionAction(activityId, value, mode);
      if (!res.ok) {
        setMsg({ type: "error", text: res.error });
        return;
      }
      const nextSt = (res.data?.status as SubmissionStatus) ?? (mode === "SUBMIT" ? "SUBMITTED" : "DRAFT");
      setStatus(nextSt);
      if (res.data?.submissionId) setSubId(res.data.submissionId);
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      onSaved(nextSt);
      setMsg({ type: "success", text: res.message ?? "Đã lưu." });
    });
  }

  function withdraw() {
    setMsg(null);
    start(async () => {
      const res = await withdrawSubmissionAction(activityId);
      if (!res.ok) {
        setMsg({ type: "error", text: res.error });
        return;
      }
      setStatus("DRAFT");
      onSaved("DRAFT");
      setMsg({ type: "info", text: res.message ?? "Đã rút bài về bản nháp." });
    });
  }

  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  return (
    <div className="space-y-5">
      <PrivacyNotice />

      {status === "RETURNED" && (
        <Alert tone="warn">
          <strong>Giảng viên đã trả bài để bạn chỉnh sửa:</strong> {latestFeedbackComment || "Hãy xem phản hồi và nộp lại."}
        </Alert>
      )}
      {status === "GRADED" && (
        <Alert tone="success">
          Bài nộp đã được chấm.{" "}
          {subId && (
            <Link href={`/learn/submissions/${subId}`} className="font-semibold underline">
              Xem điểm và phản hồi →
            </Link>
          )}
        </Alert>
      )}

      <div className={locked ? "opacity-95" : ""}>{children}</div>

      <div aria-live="polite">{msg && <Alert tone={msg.type}>{msg.text}</Alert>}</div>

      {!readOnly && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-lg">
          <div className="flex flex-wrap items-center gap-2">
            <SubmissionStatusBadge status={status} />
            {dirty && !locked && <span className="text-xs text-amber-700">Có thay đổi chưa lưu</span>}
            {subId && (
              <Link href={`/learn/submissions/${subId}`} className="text-xs font-medium text-brand-700 hover:underline">
                Xem chi tiết bài nộp
              </Link>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {status === "SUBMITTED" && canWithdraw && (
              <Button variant="outline" size="sm" disabled={pending} onClick={withdraw}>
                <RotateCcw className="h-4 w-4" aria-hidden /> Rút bài để sửa
              </Button>
            )}
            {!locked && (
              <>
                <Button variant="outline" size="sm" disabled={pending} onClick={() => save("DRAFT")}>
                  <Save className="h-4 w-4" aria-hidden /> Lưu nháp
                </Button>
                <Button size="sm" disabled={pending} onClick={() => save("SUBMIT")}>
                  <Send className="h-4 w-4" aria-hidden /> {status === "RETURNED" ? "Nộp lại bài" : "Nộp bài"}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
