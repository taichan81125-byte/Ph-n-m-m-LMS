"use client";

import { useState, useTransition } from "react";
import type { Role } from "@prisma/client";
import { adminCreateUserAction, adminToggleUserActiveAction } from "@/app/actions/instructor";
import { adminDeleteUserAction, adminUpdateUserRoleAction } from "@/app/actions/admin";
import { Alert, Badge, Button, Card, CardBody, Input, Label, Select } from "@/components/ui";

export function AdminUsersPanel({
  users,
}: {
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: Role;
    isActive: boolean;
    enrollments: number;
    submissions: number;
  }>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("INSTRUCTOR");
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
          <h2 className="mb-3 text-lg font-semibold">Cấp tài khoản mới (Sinh viên / Giảng viên / Quản trị)</h2>
          <form onSubmit={createUser} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <Label htmlFor="au-name">Họ tên</Label>
              <Input id="au-name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="au-email">Email</Label>
              <Input id="au-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="au-pw">Mật khẩu</Label>
              <Input id="au-pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="au-role">Vai trò</Label>
              <Select id="au-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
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

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs text-slate-600">
                <th className="border-b border-slate-200 px-4 py-3">Họ tên & Email</th>
                <th className="border-b border-slate-200 px-4 py-3">Phân quyền</th>
                <th className="border-b border-slate-200 px-4 py-3">Dữ liệu hoạt động</th>
                <th className="border-b border-slate-200 px-4 py-3">Trạng thái</th>
                <th className="border-b border-slate-200 px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      aria-label={`Vai trò của ${u.name}`}
                      value={u.role}
                      disabled={pending}
                      onChange={(e) =>
                        start(async () => {
                          const r = await adminUpdateUserRoleAction(u.id, e.target.value as Role);
                          setMsg(r.ok ? { type: "success", text: r.message ?? "Đã đổi vai trò." } : { type: "error", text: r.error });
                        })
                      }
                      className="w-36 py-1 text-xs"
                    >
                      <option value="STUDENT">Sinh viên</option>
                      <option value="INSTRUCTOR">Giảng viên</option>
                      <option value="ADMIN">Quản trị viên</option>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {u.enrollments} khóa · {u.submissions} bài nộp
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.isActive ? "emerald" : "rose"}>{u.isActive ? "Hoạt động" : "Đang khóa"}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => start(() => void adminToggleUserActiveAction(u.id, !u.isActive))}
                      >
                        {u.isActive ? "Khóa" : "Mở khóa"}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm(`Xóa tài khoản ${u.email}?`)) return;
                          setMsg(null);
                          start(async () => {
                            const r = await adminDeleteUserAction(u.id);
                            setMsg(r.ok ? { type: "success", text: r.message ?? "Đã xóa." } : { type: "error", text: r.error });
                          });
                        }}
                      >
                        Xóa
                      </Button>
                    </div>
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
