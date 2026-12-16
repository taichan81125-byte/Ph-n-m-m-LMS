"use client";

import { useState, useTransition } from "react";
import { FileUp, Sparkles, CheckCircle2 } from "lucide-react";
import type { AnalyzedLesson } from "@/lib/docx-ai-analyzer";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { createModuleFromWordAction } from "@/app/actions/instructor";
import { Alert, Badge, Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

export function WordModuleWizard({ courseId }: { courseId: string }) {
  const [parsing, setParsing] = useState(false);
  const [lesson, setLesson] = useState<AnalyzedLesson | null>(null);
  const [objectivesText, setObjectivesText] = useState("");
  const [criteriaText, setCriteriaText] = useState("");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 7 * 86400 * 1000).toISOString().slice(0, 16));
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  async function onUploadDocx(file: File | null) {
    if (!file) return;
    setMsg(null);
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/instructor/parse-docx", { method: "POST", body: fd });
      const data = (await res.json()) as { lesson?: AnalyzedLesson; error?: string };
      if (!res.ok || !data.lesson) {
        setMsg({ type: "error", text: data.error ?? "Không thể phân tích file Word." });
        return;
      }
      setLesson(data.lesson);
      setObjectivesText(data.lesson.objectives.join("\n"));
      setCriteriaText(data.lesson.completionCriteria.join("\n"));
      setMsg({
        type: "success",
        text: `AI đã phân tích xong “${file.name}” và đề xuất ${data.lesson.suggestedActivities.length} hoạt động học tập/ôn tập. Thầy/cô có thể chỉnh sửa mọi nội dung bên dưới trước khi gửi duyệt.`,
      });
    } catch {
      setMsg({ type: "error", text: "Lỗi kết nối khi phân tích file Word." });
    } finally {
      setParsing(false);
    }
  }

  function saveModule() {
    if (!lesson) return;
    setMsg(null);
    const chosen = lesson.suggestedActivities
      .filter((a) => a.enabled)
      .map((a) => ({
        title: a.title,
        type: a.type,
        category: a.category,
        required: a.required,
        estimatedMinutes: a.estimatedMinutes,
        instructions: a.instructions,
        dueAt: a.type === "ASSIGNMENT" ? dueDate : null,
        config: a.config,
      }));
    start(async () => {
      const r = await createModuleFromWordAction(courseId, {
        title: lesson.title,
        summary: lesson.summary,
        durationLabel: lesson.durationLabel,
        estimatedMinutes: lesson.estimatedMinutes,
        objectivesText,
        readingTitle: lesson.readingTitle,
        readingContent: lesson.readingContent,
        deliverables: lesson.deliverables,
        criteriaText,
        supportNotes: lesson.supportNotes,
        instructorNotes: lesson.instructorNotes,
        activities: chosen,
      });
      if (!r.ok) setMsg({ type: "error", text: r.error });
      else {
        setLesson(null);
        setMsg({ type: "success", text: r.message ?? "Đã tạo module và gửi duyệt." });
      }
    });
  }

  return (
    <Card className="border-brand-200 bg-gradient-to-br from-brand-50/50 to-white">
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-brand-950">
              <Sparkles className="h-5 w-5 text-brand-700" aria-hidden /> Tạo bài học từ file Word (.docx) với AI
            </h2>
            <p className="text-xs text-slate-600">
              Tải lên giáo án/tài liệu Word → AI tự động tách mục tiêu, tài liệu đọc và đề xuất bài tập nộp tệp, Quiz ôn tập, Thẻ ghi nhớ. Module mới sẽ gửi Quản trị viên phê duyệt trước khi xuất bản cho sinh viên.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-brand-800">
            <FileUp className="h-4 w-4" aria-hidden />
            <span>{parsing ? "AI đang phân tích..." : "Chọn file Word (.docx)"}</span>
            <input
              type="file"
              accept=".docx"
              className="hidden"
              disabled={parsing}
              onChange={(e) => void onUploadDocx(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

        {lesson && (
          <div className="space-y-4 rounded-2xl border border-brand-200 bg-white p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="w-title">Tên Module (có thể chỉnh sửa)</Label>
                <Input id="w-title" value={lesson.title} onChange={(e) => setLesson({ ...lesson, title: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="w-dur">Thời lượng</Label>
                <Input id="w-dur" value={lesson.durationLabel} onChange={(e) => setLesson({ ...lesson, durationLabel: e.target.value })} />
              </div>
            </div>
            <div>
              <Label htmlFor="w-sum">Tóm tắt ngắn</Label>
              <Input id="w-sum" value={lesson.summary} onChange={(e) => setLesson({ ...lesson, summary: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="w-obj">Mục tiêu học tập (mỗi dòng 1 mục tiêu)</Label>
              <Textarea id="w-obj" value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="w-read">Nội dung tài liệu đọc (Markdown)</Label>
              <Textarea
                id="w-read"
                value={lesson.readingContent}
                onChange={(e) => setLesson({ ...lesson, readingContent: e.target.value })}
                className="min-h-[160px] text-xs"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">Hoạt động AI đề xuất (bật/tắt hoặc sửa tiêu đề):</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600">Hạn nộp bài tập:</span>
                  <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-auto py-1 text-xs" />
                </div>
              </div>
              {lesson.suggestedActivities.map((act, idx) => (
                <div key={idx} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-center">
                  <input
                    type="checkbox"
                    checked={act.enabled}
                    onChange={(e) => {
                      const next = lesson.suggestedActivities.map((a, i) => (i === idx ? { ...a, enabled: e.target.checked } : a));
                      setLesson({ ...lesson, suggestedActivities: next });
                    }}
                    className="h-4 w-4 rounded"
                  />
                  <Badge tone={act.category === "REVIEW" ? "violet" : "brand"}>{ACTIVITY_TYPE_LABELS[act.type]}</Badge>
                  <Input
                    value={act.title}
                    onChange={(e) => {
                      const next = lesson.suggestedActivities.map((a, i) => (i === idx ? { ...a, title: e.target.value } : a));
                      setLesson({ ...lesson, suggestedActivities: next });
                    }}
                    className="flex-1 text-xs"
                  />
                  <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={act.required}
                      onChange={(e) => {
                        const next = lesson.suggestedActivities.map((a, i) => (i === idx ? { ...a, required: e.target.checked } : a));
                        setLesson({ ...lesson, suggestedActivities: next });
                      }}
                    />
                    Bắt buộc
                  </label>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <Button variant="outline" size="sm" onClick={() => setLesson(null)}>
                Hủy
              </Button>
              <Button disabled={pending} onClick={saveModule}>
                <CheckCircle2 className="h-4 w-4" aria-hidden /> {pending ? "Đang lưu..." : "Lưu Module & Gửi Quản trị viên duyệt"}
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
