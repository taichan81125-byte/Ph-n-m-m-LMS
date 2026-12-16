"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus, RefreshCw, UserPlus, UserX } from "lucide-react";
import type { CourseStatus } from "@prisma/client";
import {
  createModuleAction,
  enrollStudentByEmailAction,
  moveModuleOrderAction,
  regenerateJoinCodeAction,
  updateCourseAction,
  withdrawEnrollmentAction,
} from "@/app/actions/instructor";
import { Alert, Badge, Button, buttonClass, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { BulkEnrollPanel } from "./bulk-enroll-panel";

export function CourseEditor({
  course,
  modules,
  enrollments,
  canEditColor = false,
}: {
  course: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    description: string;
    audience: string;
    estimatedDuration: string;
    coverColor: string;
    status: CourseStatus;
    joinCode: string;
    objectives: string[];
  };
  modules: Array<{ id: string; order: number; title: string; isPublished: boolean; approvalStatus: string; activityCount: number }>;
  enrollments: Array<{ id: string; status: string; user: { name: string; email: string } }>;
  canEditColor?: boolean;
}) {
  const [title, setTitle] = useState(course.title);
  const [subtitle, setSubtitle] = useState(course.subtitle ?? "");
  const [description, setDescription] = useState(course.description);
  const [audience, setAudience] = useState(course.audience);
  const [estimatedDuration, setEstimatedDuration] = useState(course.estimatedDuration);
  const [coverColor, setCoverColor] = useState(course.coverColor);
  const [status, setStatus] = useState<CourseStatus>(course.status);
  const [objectivesText, setObjectivesText] = useState(course.objectives.join("\n"));
  const [joinCode, setJoinCode] = useState(course.joinCode);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [newModTitle, setNewModTitle] = useState("");
  const [newModSummary, setNewModSummary] = useState("");
  const [stuEmail, setStuEmail] = useState("");
  const [stuName, setStuName] = useState("");
  const [pending, start] = useTransition();

  function saveCourse(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await updateCourseAction(course.id, {
        title,
        subtitle,
        description,
        audience,
        estimatedDuration,
        coverColor,
        status,
        objectivesText,
      });
      setMsg(r.ok ? { type: "success", text: r.message ?? "Đã lưu." } : { type: "error", text: r.error });
    });
  }

  return (
    <div className="space-y-6">
      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody>
            <h2 className="mb-4 text-lg font-semibold">Thông tin khóa học</h2>
            <form onSubmit={saveCourse} className="space-y-3">
              <div>
                <Label htmlFor="ce-title">Tên khóa học</Label>
                <Input id="ce-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="ce-sub">Phụ đề</Label>
                  <Input id="ce-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ce-st">Trạng thái</Label>
                  <Select id="ce-st" value={status} onChange={(e) => setStatus(e.target.value as CourseStatus)}>
                    <option value="DRAFT">Nháp (DRAFT)</option>
                    <option value="PUBLISHED">Đã xuất bản (PUBLISHED)</option>
                    <option value="ARCHIVED">Lưu trữ (ARCHIVED)</option>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="ce-desc">Mô tả</Label>
                <Textarea id="ce-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="ce-aud">Đối tượng</Label>
                  <Input id="ce-aud" value={audience} onChange={(e) => setAudience(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ce-dur">Thời lượng</Label>
                  <Input id="ce-dur" value={estimatedDuration} onChange={(e) => setEstimatedDuration(e.target.value)} />
                </div>
              </div>
              <div>
                <Label htmlFor="ce-obj">Mục tiêu (mỗi dòng 1 mục tiêu)</Label>
                <Textarea id="ce-obj" value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
              </div>
              <div className="flex items-center justify-between pt-1">
                {canEditColor ? (
                  <div className="flex items-center gap-2">
                    <Label htmlFor="ce-col" className="mb-0">
                      Màu bìa
                    </Label>
                    <input id="ce-col" type="color" value={coverColor} onChange={(e) => setCoverColor(e.target.value)} className="h-8 w-12 rounded border" />
                  </div>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={pending}>
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg font-semibold">Mã lớp tham gia</h2>
            <p className="text-xs text-slate-600">Sinh viên nhập mã này trên trang Bảng điều khiển để ghi danh vào khóa học (giống Google Classroom).</p>
            <div className="rounded-xl bg-brand-50 p-4 text-center">
              <p className="font-mono text-2xl font-bold tracking-widest text-brand-800">{joinCode}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await regenerateJoinCodeAction(course.id);
                  if (r.ok && r.data?.joinCode) {
                    setJoinCode(r.data.joinCode);
                    setMsg({ type: "success", text: r.message ?? "Đã đổi mã lớp." });
                  }
                })
              }
            >
              <RefreshCw className="h-4 w-4" aria-hidden /> Tạo mã lớp mới
            </Button>
          </CardBody>
        </Card>
      </div>

      {/* DANH SÁCH MODULE */}
      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">Các module bài học ({modules.length})</h2>
          <div className="space-y-2">
            {modules.map((m, idx) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-xs font-bold text-brand-800">
                    {String(m.order).padStart(2, "0")}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-slate-900">{m.title}</p>
                      {m.approvalStatus === "PENDING_REVIEW" && <Badge tone="amber">Chờ duyệt</Badge>}
                      {m.approvalStatus === "REJECTED" && <Badge tone="rose">Cần sửa</Badge>}
                      {m.approvalStatus === "APPROVED" && <Badge tone="emerald">Đã duyệt</Badge>}
                    </div>
                    <p className="text-xs text-slate-500">
                      {m.activityCount} hoạt động · {m.isPublished ? "Đang hiển thị cho sinh viên" : "Chưa xuất bản"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending || idx === 0}
                    onClick={() => start(() => void moveModuleOrderAction(m.id, "up"))}
                    aria-label="Đưa module lên"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={pending || idx === modules.length - 1}
                    onClick={() => start(() => void moveModuleOrderAction(m.id, "down"))}
                    aria-label="Đưa module xuống"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden />
                  </Button>
                  <Link href={`/instructor/modules/${m.id}`} className={buttonClass("secondary", "sm")}>
                    Sửa nội dung & hoạt động
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 sm:grid-cols-3">
            <Input value={newModTitle} onChange={(e) => setNewModTitle(e.target.value)} placeholder="Tên module mới..." />
            <Input value={newModSummary} onChange={(e) => setNewModSummary(e.target.value)} placeholder="Tóm tắt ngắn (tùy chọn)..." />
            <Button
              size="sm"
              disabled={pending || newModTitle.trim().length < 2}
              onClick={() =>
                start(async () => {
                  const r = await createModuleAction(course.id, newModTitle, newModSummary);
                  if (r.ok) {
                    setNewModTitle("");
                    setNewModSummary("");
                    setMsg({ type: "success", text: r.message ?? "Đã thêm module." });
                  } else setMsg({ type: "error", text: r.error });
                })
              }
            >
              <Plus className="h-4 w-4" aria-hidden /> Thêm module
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* DANH SÁCH HỌC VIÊN */}
      <Card>
        <CardBody className="space-y-4">
          <h2 className="text-lg font-semibold">Sinh viên ghi danh ({enrollments.filter((e) => e.status !== "WITHDRAWN").length})</h2>
          <BulkEnrollPanel courseId={course.id} />
          <div className="grid gap-2 sm:grid-cols-3">
            <Input value={stuEmail} onChange={(e) => setStuEmail(e.target.value)} placeholder="Email sinh viên..." type="email" />
            <Input value={stuName} onChange={(e) => setStuName(e.target.value)} placeholder="Họ tên (nếu chưa có tài khoản)..." />
            <Button
              size="sm"
              disabled={pending || !stuEmail.trim()}
              onClick={() =>
                start(async () => {
                  const r = await enrollStudentByEmailAction(course.id, stuEmail, stuName);
                  if (r.ok) {
                    setStuEmail("");
                    setStuName("");
                    setMsg({ type: "success", text: r.message ?? "Đã ghi danh." });
                  } else setMsg({ type: "error", text: r.error });
                })
              }
            >
              <UserPlus className="h-4 w-4" aria-hidden /> Thêm sinh viên
            </Button>
          </div>
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {enrollments.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">Chưa có sinh viên nào ghi danh.</p>
            ) : (
              enrollments.map((e) => (
                <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                  <div>
                    <span className="font-medium text-slate-900">{e.user.name}</span>{" "}
                    <span className="text-xs text-slate-500">({e.user.email})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={e.status === "COMPLETED" ? "emerald" : e.status === "ACTIVE" ? "brand" : "slate"}>{e.status}</Badge>
                    {e.status !== "WITHDRAWN" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={pending}
                        onClick={() => start(() => void withdrawEnrollmentAction(e.id))}
                        aria-label="Hủy ghi danh"
                      >
                        <UserX className="h-4 w-4 text-rose-600" aria-hidden />
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
