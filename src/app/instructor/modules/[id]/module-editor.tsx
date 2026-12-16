"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import type { ActivityType } from "@prisma/client";
import { createActivityAction, deleteOrHideActivityAction, submitModuleForApprovalAction, updateModuleAction } from "@/app/actions/instructor";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { Alert, Badge, Button, buttonClass, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";

const ALL_TYPES = Object.keys(ACTIVITY_TYPE_LABELS) as ActivityType[];

export function ModuleEditor({
  mod,
  activities,
}: {
  mod: {
    id: string;
    title: string;
    summary: string;
    objectives: string[];
    format: string;
    durationLabel: string;
    estimatedMinutes: number;
    readingTitle: string;
    readingContent: string;
    caseContent: string;
    deliverables: string;
    completionCriteria: string[];
    supportNotes: string;
    lmsNotes: string;
    instructorNotes: string;
    scopeNote: string;
    discussionEnabled: boolean;
    isPublished: boolean;
    approvalStatus: string;
    reviewNote: string;
  };
  activities: Array<{ id: string; order: number; title: string; type: ActivityType; category: string; required: boolean; isPublished: boolean }>;
}) {
  const [title, setTitle] = useState(mod.title);
  const [summary, setSummary] = useState(mod.summary);
  const [objectivesText, setObjectivesText] = useState(mod.objectives.join("\n"));
  const [format, setFormat] = useState(mod.format);
  const [durationLabel, setDurationLabel] = useState(mod.durationLabel);
  const [estimatedMinutes, setEstimatedMinutes] = useState(mod.estimatedMinutes);
  const [readingTitle, setReadingTitle] = useState(mod.readingTitle);
  const [readingContent, setReadingContent] = useState(mod.readingContent);
  const [caseContent, setCaseContent] = useState(mod.caseContent);
  const [deliverables, setDeliverables] = useState(mod.deliverables);
  const [criteriaText, setCriteriaText] = useState(mod.completionCriteria.join("\n"));
  const [supportNotes, setSupportNotes] = useState(mod.supportNotes);
  const [lmsNotes, setLmsNotes] = useState(mod.lmsNotes);
  const [instructorNotes, setInstructorNotes] = useState(mod.instructorNotes);
  const [scopeNote, setScopeNote] = useState(mod.scopeNote);
  const [discussionEnabled, setDiscussionEnabled] = useState(mod.discussionEnabled);
  const [isPublished, setIsPublished] = useState(mod.isPublished);

  const [newActTitle, setNewActTitle] = useState("");
  const [newActType, setNewActType] = useState<ActivityType>("ASSIGNMENT");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function saveMod(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await updateModuleAction(mod.id, {
        title,
        summary,
        objectivesText,
        format,
        durationLabel,
        estimatedMinutes,
        readingTitle,
        readingContent,
        caseContent,
        deliverables,
        criteriaText,
        supportNotes,
        lmsNotes,
        instructorNotes,
        scopeNote,
        discussionEnabled,
        isPublished,
      });
      setMsg(r.ok ? { type: "success", text: r.message ?? "Đã lưu." } : { type: "error", text: r.error });
    });
  }

  return (
    <div className="space-y-6">
      {mod.approvalStatus === "PENDING_REVIEW" && (
        <Alert tone="warn">
          <strong>Module đang chờ Quản trị viên phê duyệt.</strong> Sinh viên sẽ thấy bài học này ngay sau khi Quản trị viên duyệt xuất bản.
        </Alert>
      )}
      {mod.approvalStatus === "REJECTED" && (
        <Alert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Quản trị viên yêu cầu chỉnh sửa:</strong> {mod.reviewNote || "Vui lòng rà soát lại nội dung."}
            </div>
            <Button
              size="sm"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await submitModuleForApprovalAction(mod.id);
                  setMsg(r.ok ? { type: "success", text: r.message ?? "Đã gửi duyệt lại." } : { type: "error", text: r.error });
                })
              }
            >
              Gửi duyệt lại
            </Button>
          </div>
        </Alert>
      )}
      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">Hoạt động trong module ({activities.length})</h2>
          <div className="space-y-2">
            {activities.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-400">#{a.order}</span>
                  <span className="font-medium text-slate-900">{a.title}</span>
                  <Badge tone={a.category === "REVIEW" ? "violet" : "brand"}>{ACTIVITY_TYPE_LABELS[a.type]}</Badge>
                  {a.required && <Badge tone="slate">Bắt buộc</Badge>}
                  {!a.isPublished && <Badge tone="amber">Ẩn</Badge>}
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/instructor/activities/${a.id}`} className={buttonClass("secondary", "sm")}>
                    Cấu hình, hạn nộp & thống kê
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        const r = await deleteOrHideActivityAction(a.id);
                        setMsg(r.ok ? { type: "success", text: r.message ?? "Đã cập nhật." } : { type: "error", text: r.error });
                      })
                    }
                    aria-label="Xóa hoặc ẩn hoạt động"
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" aria-hidden />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 sm:grid-cols-3">
            <Input value={newActTitle} onChange={(e) => setNewActTitle(e.target.value)} placeholder="Tiêu đề hoạt động mới..." />
            <Select value={newActType} onChange={(e) => setNewActType(e.target.value as ActivityType)}>
              {ALL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {ACTIVITY_TYPE_LABELS[t]} ({t})
                </option>
              ))}
            </Select>
            <Button
              size="sm"
              disabled={pending || newActTitle.trim().length < 2}
              onClick={() =>
                start(async () => {
                  const r = await createActivityAction(mod.id, newActTitle, newActType);
                  if (r.ok) {
                    setNewActTitle("");
                    setMsg({ type: "success", text: r.message ?? "Đã thêm hoạt động." });
                  } else setMsg({ type: "error", text: r.error });
                })
              }
            >
              <Plus className="h-4 w-4" aria-hidden /> Thêm hoạt động
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <h2 className="mb-4 text-lg font-semibold">Nội dung module</h2>
          <form onSubmit={saveMod} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="m-title">Tên module</Label>
                <Input id="m-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="m-dur">Nhãn thời lượng</Label>
                  <Input id="m-dur" value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} placeholder="60–75 phút" />
                </div>
                <div>
                  <Label htmlFor="m-min">Số phút</Label>
                  <Input id="m-min" type="number" min={5} max={600} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(Number(e.target.value) || 60)} />
                </div>
              </div>
            </div>
            <div>
              <Label htmlFor="m-sum">Tóm tắt ngắn</Label>
              <Input id="m-sum" value={summary} onChange={(e) => setSummary(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="m-fmt">Hình thức học</Label>
              <Input id="m-fmt" value={format} onChange={(e) => setFormat(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="m-obj">Mục tiêu học tập (mỗi dòng 1 mục tiêu)</Label>
              <Textarea id="m-obj" value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="m-rt">Tiêu đề tài liệu đọc</Label>
              <Input id="m-rt" value={readingTitle} onChange={(e) => setReadingTitle(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="m-rc">Nội dung tài liệu đọc (Markdown an toàn)</Label>
              <Textarea id="m-rc" value={readingContent} onChange={(e) => setReadingContent(e.target.value)} className="min-h-[200px] font-mono text-xs" />
            </div>
            <div>
              <Label htmlFor="m-cc">Dữ liệu tình huống (Markdown, tùy chọn)</Label>
              <Textarea id="m-cc" value={caseContent} onChange={(e) => setCaseContent(e.target.value)} className="min-h-[120px] font-mono text-xs" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="m-del">Sản phẩm cần nộp</Label>
                <Textarea id="m-del" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="m-cri">Tiêu chí hoàn thành (mỗi dòng 1 tiêu chí)</Label>
                <Textarea id="m-cri" value={criteriaText} onChange={(e) => setCriteriaText(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="m-sup">Tương tác, hỗ trợ & phản hồi</Label>
                <Textarea id="m-sup" value={supportNotes} onChange={(e) => setSupportNotes(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="m-ins">Ghi chú dành cho giảng viên</Label>
                <Textarea id="m-ins" value={instructorNotes} onChange={(e) => setInstructorNotes(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="m-lms">Cách tổ chức trên LMS</Label>
                <Textarea id="m-lms" value={lmsNotes} onChange={(e) => setLmsNotes(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="m-scp">Nguyên tắc phạm vi học tập</Label>
                <Textarea id="m-scp" value={scopeNote} onChange={(e) => setScopeNote(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={discussionEnabled} onChange={(e) => setDiscussionEnabled(e.target.checked)} /> Bật diễn đàn thảo luận
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} /> Hiển thị khi đã duyệt
              </label>
            </div>
            <Button type="submit" disabled={pending}>
              Lưu nội dung module
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
