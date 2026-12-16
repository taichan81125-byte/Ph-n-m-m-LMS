import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, BookOpen, CheckSquare, Settings, Users } from "lucide-react";
import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect(user.role === "INSTRUCTOR" ? "/instructor" : "/learn");
  }
  const pendingApprovals = await prisma.module.count({ where: { approvalStatus: "PENDING_REVIEW" } });

  const nav = [
    { href: "/admin", label: "Đo lường & Phân tích", icon: BarChart3 },
    { href: "/admin/approvals", label: "Duyệt nội dung Module", icon: CheckSquare, badge: pendingApprovals },
    { href: "/admin/courses", label: "Quản trị Khóa học", icon: BookOpen },
    { href: "/admin/settings", label: "Cài đặt trang web", icon: Settings },
    { href: "/admin/users", label: "Quản lý người dùng", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-violet-50 hover:text-violet-900"
            >
              <n.icon className="h-4 w-4" aria-hidden />
              <span>{n.label}</span>
              {n.badge && n.badge > 0 ? (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{n.badge}</span>
              ) : null}
            </Link>
          ))}
        </div>
        <Link
          href="/instructor/courses"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden /> Chỉnh sửa khóa học/dữ liệu
        </Link>
      </div>
      {children}
    </div>
  );
}
