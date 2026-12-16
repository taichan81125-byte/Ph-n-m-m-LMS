"use client";

import { useRef, useState } from "react";
import { Download, FileText, Trash2, UploadCloud } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import type { AssignmentConfig, AssignmentResponse } from "@/lib/activity-schemas";
import { Alert, Button, Card, CardBody, Label, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export type AttachmentItem = {
  id: string;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AssignmentActivity({
  activityId,
  config,
  initialResponse,
  initialAttachments,
  initialStatus,
  submissionId,
  canWithdraw,
  readOnly,
  latestFeedbackComment,
}: {
  activityId: string;
  config: AssignmentConfig;
  initialResponse: AssignmentResponse | null;
  initialAttachments: AttachmentItem[];
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
}) {
  const [val, setVal] = useState<AssignmentResponse>(initialResponse ?? { note: "" });
  const [attachments, setAttachments] = useState<AttachmentItem[]>(initialAttachments);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || locked) return;
    setUploadErr(null);
    setUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        if (attachments.length >= config.maxFiles) {
          setUploadErr(`Chỉ được đính kèm tối đa ${config.maxFiles} tệp.`);
          break;
        }
        const fd = new FormData();
        fd.append("activityId", activityId);
        fd.append("file", file);
        const res = await fetch("/api/submissions/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { attachment?: AttachmentItem; error?: string };
        if (!res.ok || !data.attachment) {
          setUploadErr(data.error ?? "Tải tệp lên thất bại.");
          break;
        }
        setAttachments((prev) => [...prev, data.attachment!]);
      }
    } catch {
      setUploadErr("Không thể tải tệp lên. Vui lòng thử lại.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function removeFile(id: string) {
    if (locked) return;
    setUploadErr(null);
    const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAttachments((prev) => prev.filter((a) => a.id !== id));
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setUploadErr(data.error ?? "Không thể xóa tệp.");
    }
  }

  return (
    <ActivityShell
      activityId={activityId}
      initialStatus={initialStatus}
      submissionId={submissionId}
      value={val}
      onRestoreDraft={(d) => setVal(d)}
      dirty={dirty}
      onSaved={(s) => {
        setStatus(s);
        setDirty(false);
      }}
      canWithdraw={canWithdraw}
      readOnly={readOnly}
      latestFeedbackComment={latestFeedbackComment}
    >
      <div className="space-y-5">
        {config.prompt && (
          <Card className="border-brand-200 bg-brand-50/40">
            <CardBody className="text-sm text-slate-700">
              <p className="whitespace-pre-wrap">{config.prompt}</p>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Tệp bài làm đính kèm ({attachments.length}/{config.maxFiles})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{config.allowedNote}</p>
            </div>

            {!locked && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleFiles(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/30 p-6 text-center transition hover:border-brand-500 hover:bg-brand-50/60"
              >
                <UploadCloud className="h-9 w-9 text-brand-700" aria-hidden />
                <p className="mt-2 text-sm font-semibold text-slate-800">Kéo thả tệp vào đây hoặc bấm để chọn tệp từ máy</p>
                <p className="mt-1 text-xs text-slate-500">Hỗ trợ PDF, Word, Excel, PowerPoint, CSV, ảnh (PNG/JPG), ZIP</p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.zip"
                  onChange={(e) => void handleFiles(e.target.files)}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  disabled={uploading || attachments.length >= config.maxFiles}
                  onClick={() => inputRef.current?.click()}
                >
                  {uploading ? "Đang tải tệp lên..." : "Chọn tệp đính kèm"}
                </Button>
              </div>
            )}

            {uploadErr && <Alert tone="error">{uploadErr}</Alert>}

            {attachments.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có tệp nào được đính kèm.</p>
            ) : (
              <ul className="space-y-2">
                {attachments.map((att) => (
                  <li key={att.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-5 w-5 shrink-0 text-brand-700" aria-hidden />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{att.fileName}</p>
                        <p className="text-xs text-slate-500">{formatBytes(att.sizeBytes)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/api/attachments/${att.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden /> Tải về
                      </a>
                      {!locked && (
                        <button
                          type="button"
                          onClick={() => void removeFile(att.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Xóa tệp ${att.fileName}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Label htmlFor="asg-note">Ghi chú kèm bài nộp (tùy chọn)</Label>
            <Textarea
              id="asg-note"
              disabled={locked}
              maxLength={4000}
              value={val.note ?? ""}
              onChange={(e) => {
                setVal({ note: e.target.value });
                setDirty(true);
              }}
              placeholder="Mô tả ngắn gọn tệp bạn đã nộp hoặc ghi chú gửi giảng viên..."
            />
          </CardBody>
        </Card>
      </div>
    </ActivityShell>
  );
}
