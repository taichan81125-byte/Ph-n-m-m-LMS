import Link from "next/link";
import { Bell, BookOpen, LayoutDashboard, LogOut, Megaphone, Shield, UserCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/permissions";
import { getSiteSettings } from "@/lib/site-settings";
import { prisma } from "@/lib/db";
import { signOut } from "@/auth";
import { buttonClass } from "@/components/ui";

export async function SiteHeader() {
  const [user, settings] = await Promise.all([getCurrentUser(), getSiteSettings()]);
  const unread = user ? await prisma.notification.count({ where: { userId: user.id, readAt: null } }) : 0;

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="h-1 w-full bg-gradient-to-r from-brand-900 via-brand-600 to-emerald-600" aria-hidden />
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center gap-3 px-4 sm:px-8 lg:px-12">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-brand-900">
          <img
            src="/images/ued-logo.png"
            alt="Logo Trường Đại học Giáo dục – ĐHQGHN"
            className="h-9 w-auto object-contain"
          />
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight">{settings.siteName}</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-500 sm:block">Trường ĐH Giáo dục · ĐHQGHN</span>
          </div>
        </Link>

        <nav className="ml-4 flex items-center gap-1 text-sm" aria-label="Điều hướng chính">
          <Link href="/courses" className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Khóa học</span>
            </span>
          </Link>
          {user && user.role === "STUDENT" && (
            <Link href="/learn" className="rounded-lg px-3 py-2 font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
              <span className="flex items-center gap-1.5">
                <LayoutDashboard className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Học tập</span>
              </span>
            </Link>
          )}
          {user && user.role === "INSTRUCTOR" && (
            <Link href="/instructor" className="rounded-lg bg-brand-50 px-3 py-2 font-semibold text-brand-800 transition hover:bg-brand-100">
              Quản lý giảng dạy
            </Link>
          )}
          {user && user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 font-semibold text-violet-900 transition hover:bg-violet-100"
            >
              <Shield className="h-4 w-4" aria-hidden /> Quản trị hệ thống
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          {user ? (
            <>
              <Link
                href="/learn/notifications"
                className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label={`Thông báo (${unread} chưa đọc)`}
              >
                <Bell className="h-5 w-5" aria-hidden />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link
                href="/learn/account"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50/40"
              >
                <UserCircle2 className="h-4 w-4 text-brand-700" aria-hidden />
                <span className="hidden max-w-[150px] truncate md:inline">{user.name}</span>
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                >
                  <LogOut className="h-5 w-5" aria-hidden />
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className={buttonClass("primary", "md")}>
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
      {settings.announcement && (
        <div className="border-t border-brand-100 bg-brand-50 px-4 py-1.5 text-center text-xs font-medium text-brand-900">
          <span className="inline-flex items-center gap-1.5">
            <Megaphone className="h-3.5 w-3.5 text-brand-700" aria-hidden /> {settings.announcement}
          </span>
        </div>
      )}
    </header>
  );
}
