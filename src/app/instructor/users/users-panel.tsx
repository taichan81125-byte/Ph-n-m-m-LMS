"use client";

import { useState, useTransition } from "react";
import type { Role } from "@prisma/client";
import { adminCreateUserAction, adminResolveDataRequestAction, adminToggleUserActiveAction } from "@/app/actions/instructor";
import { Alert, Badge, Button, Card, CardBody, Input, Label, Select } from "@/components/ui";

export function UsersPanel({
  users,
  requests,
}: {
  users: Array<{ id: string; name: string; email: string; role: Role; isActive: boolean; isDemo: boolean }>;
  requests: Array<{ id: string; note: string; status: string; user: { name: string; email: string } }>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("STUDENT");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  function createUser(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await adminCreateUserAction({ name, email, password, role });
      if (r.ok) {
        setName("");
        setEmail("");
        setPassword("");
        setMsg({ type: "success", text: r.message ?? "Đã tạo tài khoản." });
      } else setMsg({ type: "error", text: r.error });
    });
  }

  return (
    <div className="space-y-6">
      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

      <Card>
        <CardBody>
          <h2 className="mb-3 text-lg font-semibold">Tạo tài khoản mới (Quản trị viên)</h2>
          <form onSubmit={createUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <Label htmlFor="u-name">Họ tên</Label>
              <Input id="u-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="u-email">Email</Label>
              <Input id="u-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="u-pw">Mật khẩu</Label>
              <Input id="u-pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="u-role">Vai trò</Label>
              <Select id="u-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                <option value="STUDENT">Sinh viên</option>
                <option value="INSTRUCTOR">Giảng viên</option>
                <option value="ADMIN">Quản trị viên</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={pending} className="w-full">
                Tạo tài khoản
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {requests.length > 0 && (
        <Card className="border-rose-200">
          <CardBody className="space-y-3">
            <h2 className="text-lg font-semibold text-rose-900">Yêu cầu xóa tài khoản & dữ liệu ({requests.length})</h2>
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-sm">
                <div>
                  <p className="font-semibold">
                    {r.user.name} ({r.user.email})
                  </p>
                  {r.note && <p className="text-xs text-slate-600">{r.note}</p>}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        const res = await adminResolveDataRequestAction(r.id, true);
                        setMsg(res.ok ? { type: "success", text: res.message ?? "Đã xóa." } : { type: "error", text: res.error });
                      })
                    }
                  >
                    Xóa tài khoản & dữ liệu
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => start(() => void adminResolveDataRequestAction(r.id, false))}
                  >
                    Đóng yêu cầu
                  </Button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs text-slate-600">
                <th className="border-b border-slate-200 px-4 py-3">Họ tên</th>
                <th className="border-b border-slate-200 px-4 py-3">Email</th>
                <th className="border-b border-slate-200 px-4 py-3">Vai trò</th>
                <th className="border-b border-slate-200 px-4 py-3">Trạng thái</th>
                <th className="border-b border-slate-200 px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 font-medium">
                    {u.name} {u.isDemo && <Badge tone="amber">Demo</Badge>}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={u.role === "ADMIN" ? "violet" : u.role === "INSTRUCTOR" ? "brand" : "slate"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge tone={u.isActive ? "emerald" : "rose"}>{u.isActive ? "Hoạt động" : "Đang khóa"}</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => start(() => void adminToggleUserActiveAction(u.id, !u.isActive))}
                    >
                      {u.isActive ? "Khóa" : "Mở khóa"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
