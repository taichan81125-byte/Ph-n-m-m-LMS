"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { markModuleReadAction } from "@/app/actions/learn";
import { Button } from "@/components/ui";

export function MarkReadButton({ moduleId, alreadyRead }: { moduleId: string; alreadyRead: boolean }) {
  const [done, setDone] = useState(alreadyRead);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function mark() {
    setErr(null);
    start(async () => {
      const res = await markModuleReadAction(moduleId);
      if (res.ok) {
        setDone(true);
        router.refresh();
      } else {
        setErr(res.error);
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button variant={done ? "secondary" : "primary"} onClick={mark} disabled={pending || done}>
        <CheckCircle2 className="h-4 w-4" aria-hidden />
        {done ? "Đã hoàn thành phần đọc ✓" : pending ? "Đang lưu..." : "Tôi đã đọc xong tài liệu"}
      </Button>
      {err && <p className="text-xs text-rose-600">{err}</p>}
    </div>
  );
}
