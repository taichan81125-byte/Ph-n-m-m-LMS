import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/permissions";
import { getSiteSettings } from "@/lib/site-settings";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    if (user.role === "ADMIN") redirect("/admin");
    if (user.role === "INSTRUCTOR") redirect("/instructor");
    redirect("/learn");
  }
  const settings = await getSiteSettings();
  return (
    <div className="py-6">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">{settings.institutionName}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Cổng học tập trực tuyến {settings.siteName}</h1>
        <p className="mt-1.5 text-sm text-slate-600">Đăng nhập bằng tài khoản sinh viên, giảng viên, quản trị viên hoặc đăng ký tài khoản sinh viên mới.</p>
      </div>
      <LoginForm allowSignup={settings.allowStudentSignup} />
    </div>
  );
}
