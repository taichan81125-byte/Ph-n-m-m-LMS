"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCourseAction } from "@/app/actions/instructor";
import { Alert, Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

export function NewCourseForm({ canEditColor = false }: { canEditColor?: boolean }) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("Sinh viên Trường Đại học Giáo dục, ĐHQGHN");
  const [estimatedDuration, setEstimatedDuration] = useState("5 giờ");
  const [coverColor, setCoverColor] = useState("#0f766e");
  const [objectivesText, setObjectivesText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    start(async () => {
      const res = await createCourseAction({
        title,
        subtitle,
        description,
        audience,
        estimatedDuration,
        coverColor,
        objectivesText,
      });
      if (!res.ok) setErr(res.error);
      else if (res.data?.id) router.push(`/instructor/courses/${res.data.id}`);
    });
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardBody>
        <form onSubmit={onSubmit} className="space-y-4">
          {err && <Alert tone="error">{err}</Alert>}
          <div>
            <Label htmlFor="c-title">Tên khóa học *</Label>
            <Input id="c-title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Kỹ năng lập kế hoạch học tập" />
          </div>
          <div>
            <Label htmlFor="c-sub">Phụ đề</Label>
            <Input id="c-sub" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Khóa học trực tuyến ngắn hạn" />
          </div>
          <div>
            <Label htmlFor="c-desc">Mô tả khóa học *</Label>
            <Textarea id="c-desc" required value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="c-aud">Đối tượng *</Label>
              <Input id="c-aud" required value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="c-dur">Thời lượng dự kiến *</Label>
              <Input id="c-dur" required value={estimatedDuration} onChange={(e) => setEstimatedDuration(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="c-obj">Mục tiêu khóa học (mỗi dòng 1 mục tiêu)</Label>
            <Textarea id="c-obj" value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} placeholder="Mục tiêu 1&#10;Mục tiêu 2" />
          </div>
          {canEditColor && (
            <div className="flex items-center gap-3">
              <Label htmlFor="c-color" className="mb-0">
                Màu bìa
              </Label>
              <input id="c-color" type="color" value={coverColor} onChange={(e) => setCoverColor(e.target.value)} className="h-9 w-14 cursor-pointer rounded border" />
            </div>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? "Đang tạo..." : "Tạo khóa học & thêm module"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
