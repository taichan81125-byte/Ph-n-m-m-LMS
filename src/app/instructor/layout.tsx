import Link from "next/link";
import { BarChart3, BookOpen, ClipboardCheck, FileUp, LayoutDashboard, Shield, Video } from "lucide-react";
import { requireStaff } from "@/lib/permissions";

export default async function InstructorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const nav = [
    { href: "/instructor", label: "Tổng quan", icon: LayoutDashboard },
    { href: "/instructor/courses", label: "Khóa học & Bài học", icon: BookOpen },
    { href: "/instructor/assignments", label: "Giao bài tập", icon: FileUp },
    { href: "/instructor/meetings", label: "Lịch học Google Meet", icon: Video },
    { href: "/instructor/submissions", label: "Chấm bài & Phản hồi", icon: ClipboardCheck },
    { href: "/instructor/analytics", label: "Phân tích & Bảng điểm", icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
            >
              <n.icon className="h-4 w-4" aria-hidden />
              {n.label}
            </Link>
          ))}
        </div>
        {user.role === "ADMIN" && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800 ring-1 ring-violet-200 hover:bg-violet-100"
          >
            <Shield className="h-3.5 w-3.5" aria-hidden /> Về Trung tâm Quản trị (/admin)
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}
