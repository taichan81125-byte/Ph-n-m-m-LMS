import { getSiteSettings } from "@/lib/site-settings";
import { SiteSettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cài đặt trang web" };

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Chỉnh sửa toàn bộ trang web & cấu hình hệ thống</h1>
        <p className="text-sm text-slate-600">
          Thay đổi tiêu đề, thông điệp trang chủ, banner thông báo toàn hệ thống, chân trang và chính sách đăng ký sinh viên.
        </p>
      </div>
      <SiteSettingsForm initial={settings} />
    </div>
  );
}
