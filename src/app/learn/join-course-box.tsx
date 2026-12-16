"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { joinCourseAction } from "@/app/actions/learn";
import { Alert, Button, Input } from "@/components/ui";

export function JoinCourseBox({ autoFocus = false }: { autoFocus?: boolean }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await joinCourseAction(code);
      if (!res.ok) {
        setMsg({ type: "error", text: res.error });
        return;
      }
      setCode("");
      setMsg({ type: "success", text: res.message ?? "Đã tham gia khóa học." });
      if (res.data?.slug) router.push(`/learn/course/${res.data.slug}`);
    });
  }

  return (
    <div className="space-y-2">
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="join-code" className="sr-only">
          Mã lớp
        </label>
        <Input
          id="join-code"
          autoFocus={autoFocus}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Nhập mã lớp (VD: CHITIEU)"
          maxLength={20}
          className="sm:max-w-xs uppercase tracking-wider"
        />
        <Button type="submit" disabled={pending || !code.trim()}>
          <KeyRound className="h-4 w-4" aria-hidden />
          {pending ? "Đang kiểm tra..." : "Tham gia khóa học"}
        </Button>
      </form>
      {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
    </div>
  );
}
