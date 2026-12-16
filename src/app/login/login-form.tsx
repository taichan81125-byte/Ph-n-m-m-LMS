"use client";

import { useActionState, useState } from "react";
import { GraduationCap, LogIn, UserPlus } from "lucide-react";
import { loginAction, signupStudentAction } from "@/app/actions/auth";
import { Alert, Button, Card, CardBody, Input, Label } from "@/components/ui";

const QUICK_ACCOUNTS = [
  { label: "Sinh viên 1 · Trần Minh Quân", sub: "Đã chấm Module 1, đã nộp Module 2", email: "sinhvien1@demo.ued.vn" },
  { label: "Sinh viên 2 · Lê Hoàng Anh", sub: "Đang thực hành Module 1", email: "sinhvien2@demo.ued.vn" },
  { label: "Giảng viên · TS. Nguyễn Thảo Linh", sub: "Quản lý khóa học & chấm Rubric", email: "giangvien@demo.ued.vn" },
  { label: "Quản trị viên · UEd", sub: "Quản trị toàn hệ thống", email: "admin@demo.ued.vn" },
];

export function LoginForm({ allowSignup }: { allowSignup: boolean }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginState, loginDispatch, loginPending] = useActionState(loginAction, null);
  const [signupState, signupDispatch, signupPending] = useActionState(signupStudentAction, null);

  function fillQuick(accEmail: string) {
    setMode("login");
    setEmail(accEmail);
    setPassword("Demo@123");
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardBody className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                mode === "login" ? "bg-white text-brand-800 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Đăng nhập
            </button>
            {allowSignup && (
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  mode === "signup" ? "bg-white text-brand-800 shadow-xs" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Đăng ký sinh viên
              </button>
            )}
          </div>

          {mode === "login" ? (
            <form action={loginDispatch} className="space-y-4">
              {loginState?.error && <Alert tone="error">{loginState.error}</Alert>}
              <div>
                <Label htmlFor="login-email">Email trường / tài khoản</Label>
                <Input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sinhvien1@demo.ued.vn"
                />
              </div>
              <div>
                <Label htmlFor="login-password">Mật khẩu</Label>
                <Input
                  id="login-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <Button type="submit" size="lg" disabled={loginPending} className="w-full">
                <LogIn className="h-4 w-4" aria-hidden />
                {loginPending ? "Đang đăng nhập..." : "Đăng nhập vào hệ thống"}
              </Button>
            </form>
          ) : (
            <form action={signupDispatch} className="space-y-4">
              {signupState?.error && <Alert tone="error">{signupState.error}</Alert>}
              {signupState?.ok && <Alert tone="success">{signupState.ok}</Alert>}
              <Alert tone="info">
                Dành cho sinh viên Trường Đại học Giáo dục – ĐHQGHN tự tạo tài khoản tham gia khóa học. Tài khoản giảng viên do quản trị viên cấp.
              </Alert>
              <div>
                <Label htmlFor="signup-name">Họ và tên sinh viên</Label>
                <Input id="signup-name" name="name" required minLength={2} maxLength={100} placeholder="Nguyễn Minh An" />
              </div>
              <div>
                <Label htmlFor="signup-email">Email sinh viên</Label>
                <Input id="signup-email" name="email" type="email" required autoComplete="email" placeholder="ten@vnu.edu.vn" />
              </div>
              <div>
                <Label htmlFor="signup-password">Mật khẩu (tối thiểu 6 ký tự)</Label>
                <Input id="signup-password" name="password" type="password" required minLength={6} autoComplete="new-password" />
              </div>
              <Button type="submit" size="lg" disabled={signupPending} className="w-full">
                <UserPlus className="h-4 w-4" aria-hidden />
                {signupPending ? "Đang tạo tài khoản..." : "Đăng ký sinh viên"}
              </Button>
            </form>
          )}
        </CardBody>
      </Card>

      <Card className="border-brand-100 bg-gradient-to-b from-brand-50/50 to-white lg:col-span-5">
        <CardBody className="space-y-4 p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-700 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-semibold text-slate-900">Truy cập nhanh theo vai trò</h2>
              <p className="text-xs text-slate-500">Chọn một tài khoản bên dưới để điền sẵn</p>
            </div>
          </div>
          <div className="space-y-2">
            {QUICK_ACCOUNTS.map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => fillQuick(a.email)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs transition hover:border-brand-500 hover:bg-brand-50/50"
              >
                <p className="font-semibold text-slate-900">{a.label}</p>
                <p className="mt-0.5 text-slate-500">
                  {a.sub} · <span className="text-brand-700">{a.email}</span>
                </p>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Mật khẩu mặc định: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">Demo@123</code> · Mã lớp:{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">CHITIEU</code>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
