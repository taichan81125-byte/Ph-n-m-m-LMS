"use client";

import { useTransition } from "react";
import { CheckCheck } from "lucide-react";
import { markNotificationsReadAction } from "@/app/actions/learn";
import { Button } from "@/components/ui";

export function MarkAllReadButton() {
  const [pending, start] = useTransition();
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={() => start(() => void markNotificationsReadAction())}>
      <CheckCheck className="h-4 w-4" aria-hidden /> Đánh dấu tất cả đã đọc
    </Button>
  );
}
