import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { UsersPanel } from "./users-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản lý người dùng" };

export default async function InstructorUsersPage() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/instructor");

  const [users, requests] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: { id: true, name: true, email: true, role: true, isActive: true, isDemo: true },
    }),
    prisma.dataRequest.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Quản lý người dùng & yêu cầu dữ liệu</h1>
      <UsersPanel users={users} requests={requests} />
    </div>
  );
}
