import { prisma } from "@/lib/db";
import { AdminUsersPanel } from "./admin-users-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý người dùng" };

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    include: {
      _count: { select: { enrollments: true, submissions: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý tài khoản & phân quyền</h1>
        <p className="text-sm text-slate-600">Cấp tài khoản mới, phân quyền Sinh viên / Giảng viên / Quản trị viên và theo dõi dữ liệu hoạt động.</p>
      </div>
      <AdminUsersPanel
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          isActive: u.isActive,
          enrollments: u._count.enrollments,
          submissions: u._count.submissions,
        }))}
      />
    </div>
  );
}
