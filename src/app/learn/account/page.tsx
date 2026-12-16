import { requireUser } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { Badge, Card, CardBody } from "@/components/ui";
import { AccountForms } from "./account-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tài khoản" };

export default async function AccountPage() {
  const user = await requireUser();
  const openReq = await prisma.dataRequest.findFirst({ where: { userId: user.id, status: "OPEN" } });
  const roleLabel = user.role === "ADMIN" ? "Quản trị viên" : user.role === "INSTRUCTOR" ? "Giảng viên" : "Sinh viên";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tài khoản của tôi</h1>
        <p className="mt-1 text-sm text-slate-600">Quản lý thông tin hiển thị, mật khẩu và quyền riêng tư.</p>
      </div>
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div>
            <p className="font-semibold text-slate-900">{user.name}</p>
            <p className="text-slate-500">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <Badge tone="brand">{roleLabel}</Badge>
          </div>
        </CardBody>
      </Card>
      <AccountForms initialName={user.name} hasOpenDelete={!!openReq} showDeleteSection={user.role === "STUDENT"} />
    </div>
  );
}
