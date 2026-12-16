"use client";

import { useState, useTransition } from "react";
import { FileUp } from "lucide-react";
import { createFileAssignmentAction } from "@/app/actions/instructor";
import { Alert, Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";

export function AssignmentCreator({
  modules,
}: {
  modules: Array<{ id: string; label: string }>;
}) {
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400 * 1000);
    return d.toISOString().slice(0, 16);
  });
  const [maxScore, setMaxScore] = useState("10");
  const [maxFiles, setMaxFiles] = useState("3");
  const [required, setRequired] = useState(true);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await createFileAssignmentAction({
        moduleId,
        title,
        instructions,
        prompt: instructions,
        dueAt,
        maxScore: maxScore.trim() ? Number(maxScore) : 10,
        required,
        maxFiles: Number(maxFiles) || 3,
      });
      if (!res.ok) setMsg({ type: "error", text: res.error });
      else {
        setTitle("");
        setInstructions("");
        setMsg({ type: "success", text: res.message ?? "Đã giao bài tập." });
      }
    });
  }

  return (
    <Card>
      <CardBody>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <FileUp className="h-5 w-5 text-brand-700" aria-hidden /> Giao bài tập nộp tệp mới cho sinh viên
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="asg-mod">Chọn Module *</Label>
              <Select id="asg-mod" value={moduleId} onChange={(e) => setModuleId(e.target.value)} required>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="asg-due">Hạn nộp bài *</Label>
              <Input id="asg-due" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} required />
            </div>
          </div>
          <div>
            <Label htmlFor="asg-title">Tiêu đề bài tập *</Label>
            <Input
              id="asg-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Nộp tệp kế hoạch chi tiêu cá nhân giả định (Word/PDF/Excel)"
            />
          </div>
          <div>
            <Label htmlFor="asg-ins">Đề bài & hướng dẫn chi tiết *</Label>
            <Textarea
              id="asg-ins"
              required
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Mô tả rõ yêu cầu sản phẩm, định dạng tệp cần nộp và tiêu chí chấm điểm..."
              className="min-h-[110px]"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="asg-score">Điểm tối đa</Label>
              <Input id="asg-score" type="number" min={1} max={100} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="asg-maxf">Số tệp tối đa</Label>
              <Select id="asg-maxf" value={maxFiles} onChange={(e) => setMaxFiles(e.target.value)}>
                <option value="1">1 tệp</option>
                <option value="2">2 tệp</option>
                <option value="3">3 tệp</option>
                <option value="5">5 tệp</option>
              </Select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="h-4 w-4 rounded" />
                Bắt buộc để qua module
              </label>
            </div>
          </div>
          <Button type="submit" disabled={pending || !moduleId}>
            <FileUp className="h-4 w-4" aria-hidden /> {pending ? "Đang giao bài..." : "Giao bài tập & gửi thông báo sinh viên"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
