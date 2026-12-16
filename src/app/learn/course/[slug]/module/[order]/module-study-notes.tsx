"use client";

import { useEffect, useState } from "react";
import { Download, NotebookPen } from "lucide-react";
import { Button, Card, CardBody, Textarea } from "@/components/ui";

export function ModuleStudyNotes({ moduleId, moduleTitle }: { moduleId: string; moduleTitle: string }) {
  const key = `ued-notes:${moduleId}`;
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setText(stored);
    } catch {
      // ignore
    }
  }, [key]);

  function onChange(val: string) {
    setText(val);
    setSaved(false);
    try {
      localStorage.setItem(key, val);
      setSaved(true);
    } catch {
      // ignore
    }
  }

  function exportNotes() {
    const content = `GHI CHÚ HỌC TẬP — ${moduleTitle}\n========================================\n\n${text}`;
    const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ghi-chu-${moduleId.slice(0, 6)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardBody className="p-4 sm:p-5">
        <details>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-slate-900">
            <span className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-brand-700" aria-hidden />
              Sổ ghi chú cá nhân cho bài học này {text.trim() ? `(${text.trim().length} ký tự)` : "(tự động lưu)"}
            </span>
            <span className="text-xs font-normal text-brand-700">Mở sổ ghi chú</span>
          </summary>
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            <Textarea
              value={text}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Ghi lại ý chính, câu hỏi muốn trao đổi trên Google Meet hoặc dẫn chứng cho bài tập..."
              className="min-h-[110px] text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>{saved ? "Đã tự động lưu trên trình duyệt của bạn." : "Ghi chú riêng tư chỉ lưu trên máy của bạn."}</span>
              <Button variant="outline" size="sm" disabled={!text.trim()} onClick={exportNotes}>
                <Download className="h-3.5 w-3.5" aria-hidden /> Tải ghi chú (.txt)
              </Button>
            </div>
          </div>
        </details>
      </CardBody>
    </Card>
  );
}
