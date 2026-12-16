"use client";

import { useState, useTransition } from "react";
import type { ActivityType } from "@prisma/client";
import { updateActivityAction } from "@/app/actions/instructor";
import { ACTIVITY_TYPE_LABELS } from "@/lib/activity-schemas";
import { ACTIVITY_CONFIG_TEMPLATES } from "@/lib/activity-templates";
import { Alert, Badge, Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";

export function ActivityEditor({
  activity,
}: {
  activity: {
    id: string;
    title: string;
    type: ActivityType;
    category: "CORE" | "REVIEW";
    instructions: string;
    required: boolean;
    isPublished: boolean;
    estimatedMinutes: number | null;
    maxScore: number | null;
    dueAt: string | null;
    config: unknown;
    rubric: unknown;
  };
}) {
  const [title, setTitle] = useState(activity.title);
  const [category, setCategory] = useState<"CORE" | "REVIEW">(activity.category);
  const [instructions, setInstructions] = useState(activity.instructions);
  const [required, setRequired] = useState(activity.required);
  const [isPublished, setIsPublished] = useState(activity.isPublished);
  const [estimatedMinutes, setEstimatedMinutes] = useState(activity.estimatedMinutes != null ? String(activity.estimatedMinutes) : "");
  const [maxScore, setMaxScore] = useState(activity.maxScore != null ? String(activity.maxScore) : "");
  const [dueAt, setDueAt] = useState(activity.dueAt ? activity.dueAt.slice(0, 16) : "");
  const [configJson, setConfigJson] = useState(() => JSON.stringify(activity.config, null, 2));
  const [rubricJson, setRubricJson] = useState(() => (activity.rubric ? JSON.stringify(activity.rubric, null, 2) : ""));
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await updateActivityAction(activity.id, {
        title,
        category,
        instructions,
        required,
        isPublished,
        estimatedMinutes: estimatedMinutes.trim() ? Number(estimatedMinutes) : null,
        maxScore: maxScore.trim() ? Number(maxScore) : null,
        dueAt: dueAt.trim() ? dueAt : null,
        configJson,
        rubricJson,
      });
      setMsg(r.ok ? { type: "success", text: r.message ?? "Đã lưu." } : { type: "error", text: r.error });
    });
  }

  return (
    <Card>
      <CardBody>
        <form onSubmit={save} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">{ACTIVITY_TYPE_LABELS[activity.type]}</Badge>
            <span className="text-xs text-slate-500">Loại: {activity.type}</span>
          </div>
          {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="a-title">Tiêu đề</Label>
              <Input id="a-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="a-cat">Nhóm hiển thị</Label>
              <Select id="a-cat" value={category} onChange={(e) => setCategory(e.target.value as "CORE" | "REVIEW")}>
                <option value="CORE">Hoạt động thực hành / bài nộp (CORE)</option>
                <option value="REVIEW">Hoạt động ôn tập & tương tác (REVIEW)</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="a-min">Thời gian dự kiến (phút)</Label>
              <Input id="a-min" type="number" min={1} max={300} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="a-max">Điểm tối đa</Label>
              <Input id="a-max" type="number" min={1} max={1000} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="a-due">Hạn nộp (tùy chọn)</Label>
              <Input id="a-due" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="a-ins">Hướng dẫn thực hiện (Markdown)</Label>
            <Textarea id="a-ins" value={instructions} onChange={(e) => setInstructions(e.target.value)} className="min-h-[120px]" />
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} /> Bắt buộc để hoàn thành module
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} /> Xuất bản hoạt động
            </label>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label htmlFor="a-cfg" className="mb-0">
                Cấu hình hoạt động (JSON – được kiểm tra hợp lệ bằng Zod)
              </Label>
              <button
                type="button"
                onClick={() => setConfigJson(JSON.stringify(ACTIVITY_CONFIG_TEMPLATES[activity.type], null, 2))}
                className="text-xs font-medium text-brand-700 hover:underline"
              >
                Nạp cấu hình mẫu
              </button>
            </div>
            <Textarea
              id="a-cfg"
              value={configJson}
              onChange={(e) => setConfigJson(e.target.value)}
              className="min-h-[240px] font-mono text-xs"
            />
          </div>
          <div>
            <Label htmlFor="a-rub">Rubric đánh giá (JSON mảng tiêu chí, để trống nếu không dùng)</Label>
            <Textarea
              id="a-rub"
              value={rubricJson}
              onChange={(e) => setRubricJson(e.target.value)}
              placeholder='[{"id":"r1","title":"Tiêu chí 1","description":"Mô tả","maxPoints":4}]'
              className="min-h-[120px] font-mono text-xs"
            />
          </div>
          <Button type="submit" disabled={pending}>
            Lưu hoạt động
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
