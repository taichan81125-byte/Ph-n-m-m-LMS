"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import type { SiteSettingsData } from "@/lib/site-settings";
import { updateSiteSettingsAction } from "@/app/actions/admin";
import { Alert, Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

export function SiteSettingsForm({ initial }: { initial: SiteSettingsData }) {
  const [form, setForm] = useState<SiteSettingsData>(initial);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await updateSiteSettingsAction(form);
      setMsg(r.ok ? { type: "success", text: r.message ?? "Đã lưu cấu hình." } : { type: "error", text: r.error });
    });
  }

  return (
    <Card className="max-w-3xl">
      <CardBody>
        <form onSubmit={onSubmit} className="space-y-4">
          {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="st-name">Tên nền tảng (Header & Logo)</Label>
              <Input id="st-name" required value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="st-inst">Tên trường / đơn vị đào tạo</Label>
              <Input id="st-inst" required value={form.institutionName} onChange={(e) => setForm({ ...form, institutionName: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="st-ht">Tiêu đề chính (Hero Trang chủ)</Label>
            <Input id="st-ht" required value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="st-hs">Mô tả ngắn (Hero Trang chủ)</Label>
            <Textarea id="st-hs" required value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="st-ann">Thông báo toàn hệ thống (hiển thị banner đầu trang nếu có nhập)</Label>
            <Input
              id="st-ann"
              value={form.announcement}
              onChange={(e) => setForm({ ...form, announcement: e.target.value })}
              placeholder="VD: Thông báo mở đợt nộp bài cuối kỳ đến hết ngày 30/12..."
            />
          </div>
          <div>
            <Label htmlFor="st-ft">Dòng bản quyền chân trang (Footer)</Label>
            <Input id="st-ft" value={form.footerNote} onChange={(e) => setForm({ ...form, footerNote: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.allowStudentSignup}
              onChange={(e) => setForm({ ...form, allowStudentSignup: e.target.checked })}
              className="h-4 w-4 rounded"
            />
            Cho phép sinh viên tự đăng ký tài khoản mới trên trang Đăng nhập
          </label>
          <Button type="submit" disabled={pending}>
            <Save className="h-4 w-4" aria-hidden /> {pending ? "Đang lưu..." : "Lưu cấu hình trang web"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
