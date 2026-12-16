"use client";

import { useState, useTransition } from "react";
import { CalendarPlus, ExternalLink, Trash2, Video } from "lucide-react";
import { createLiveSessionAction, deleteLiveSessionAction } from "@/app/actions/instructor";
import { Alert, Badge, Button, buttonClass, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export function MeetingManager({
  courses,
  sessions,
}: {
  courses: Array<{ id: string; title: string }>;
  sessions: Array<{
    id: string;
    title: string;
    description: string;
    meetUrl: string;
    startsAt: string;
    durationMinutes: number;
    courseTitle: string;
  }>;
}) {
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [meetUrl, setMeetUrl] = useState("");
  const [startsAt, setStartsAt] = useState(() => {
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    d.setMinutes(0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await createLiveSessionAction({
        courseId,
        title,
        description,
        meetUrl,
        startsAt,
        durationMinutes: Number(durationMinutes) || 60,
      });
      if (!r.ok) setMsg({ type: "error", text: r.error });
      else {
        setTitle("");
        setMeetUrl("");
        setDescription("");
        setMsg({ type: "success", text: r.message ?? "Đã đặt lịch học Google Meet." });
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardBody>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <CalendarPlus className="h-5 w-5 text-brand-700" aria-hidden /> Đặt lịch học trực tuyến Google Meet
          </h2>
          <form onSubmit={onSubmit} className="space-y-4">
            {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="mt-course">Khóa học *</Label>
                <Select id="mt-course" value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="mt-title">Chủ đề buổi học *</Label>
                <Input
                  id="mt-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Buổi giải đáp Module 2 & hướng dẫn bài tập"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="mt-start">Thời gian bắt đầu *</Label>
                <Input id="mt-start" type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="mt-dur">Thời lượng (phút)</Label>
                <Input
                  id="mt-dur"
                  type="number"
                  min={15}
                  max={300}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="mt-url">Link phòng Google Meet *</Label>
                <Input
                  id="mt-url"
                  type="url"
                  required
                  value={meetUrl}
                  onChange={(e) => setMeetUrl(e.target.value)}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="mt-desc">Nội dung / lưu ý cho sinh viên (tùy chọn)</Label>
              <Textarea
                id="mt-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="VD: Các em chuẩn bị trước bảng phân loại Module 2 để trao đổi trực tiếp..."
                className="min-h-[76px]"
              />
            </div>
            <Button type="submit" disabled={pending || !courseId}>
              <Video className="h-4 w-4" aria-hidden /> {pending ? "Đang tạo lịch..." : "Tạo lịch Google Meet & gửi thông báo sinh viên"}
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Danh sách lịch học đã tạo ({sessions.length})</h2>
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500">Chưa có buổi học Google Meet nào được lên lịch.</p>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {sessions.map((s) => {
                const isPast = new Date(s.startsAt).getTime() + s.durationMinutes * 60000 < Date.now();
                return (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Video className="h-4 w-4 text-brand-700" aria-hidden />
                        <span className="font-semibold text-slate-900">{s.title}</span>
                        <Badge tone={isPast ? "slate" : "emerald"}>{isPast ? "Đã diễn ra" : "Sắp diễn ra"}</Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        {s.courseTitle} · <strong>{formatDateTime(s.startsAt)}</strong> ({s.durationMinutes} phút)
                      </p>
                      {s.description && <p className="text-xs text-slate-500">{s.description}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <a href={s.meetUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "sm")}>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Mở Google Meet
                      </a>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          start(async () => {
                            const r = await deleteLiveSessionAction(s.id);
                            setMsg(r.ok ? { type: "success", text: r.message ?? "Đã xóa." } : { type: "error", text: r.error });
                          })
                        }
                        aria-label="Xóa lịch học"
                      >
                        <Trash2 className="h-4 w-4 text-rose-600" aria-hidden />
                      </Button>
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
