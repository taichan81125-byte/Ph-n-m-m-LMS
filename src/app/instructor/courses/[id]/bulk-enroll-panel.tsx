"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Upload } from "lucide-react";
import { Alert, Button, Label, Textarea } from "@/components/ui";

type BulkResult = {
  totalScanned: number;
  added: Array<{ email: string; name: string }>;
  alreadyEnrolled: Array<{ email: string; name: string }>;
  missingAccounts: string[];
  invalidAccounts: Array<{ email: string; reason: string }>;
};

export function BulkEnrollPanel({ courseId }: { courseId: string }) {
  const [emailsText, setEmailsText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<BulkResult | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResult(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("emailsText", emailsText);
      if (file) fd.append("file", file);
      const res = await fetch(`/api/instructor/courses/${courseId}/bulk-enroll`, { method: "POST", body: fd });
      const data = (await res.json()) as BulkResult & { error?: string };
      if (!res.ok) {
        setErr(data.error ?? "Không thể xử lý danh sách sinh viên.");
        return;
      }
      setResult(data);
      setEmailsText("");
      setFile(null);
      router.refresh();
    } catch {
      setErr("Lỗi kết nối khi gửi danh sách.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-brand-200 bg-brand-50/35 p-4">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-bold text-brand-950">
          <FileSpreadsheet className="h-4 w-4 text-brand-700" aria-hidden /> Thêm nhiều sinh viên cùng lúc (Excel / Word / CSV / Danh sách)
        </h3>
        <p className="mt-0.5 text-xs text-slate-600">
          Tải lên tệp danh sách lớp (.xlsx, .docx, .csv, .txt) hoặc dán nhiều email. Hệ thống tự động kiểm tra tài khoản đã tồn tại và gửi thông báo những trường hợp chưa có tài khoản.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label htmlFor="bulk-file">Tải tệp Excel / Word / CSV (tùy chọn)</Label>
            <input
              id="bulk-file"
              type="file"
              accept=".xlsx,.docx,.csv,.txt"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-brand-800 hover:file:bg-brand-100"
            />
          </div>
          <div>
            <Label htmlFor="bulk-text">Hoặc dán danh sách email (mỗi dòng hoặc cách bằng dấu phẩy)</Label>
            <Textarea
              id="bulk-text"
              value={emailsText}
              onChange={(e) => setEmailsText(e.target.value)}
              placeholder="sinhvien1@demo.ued.vn&#10;sinhvien2@demo.ued.vn"
              className="min-h-[68px] text-xs"
            />
          </div>
        </div>
        <Button type="submit" size="sm" disabled={loading || (!file && !emailsText.trim())}>
          <Upload className="h-3.5 w-3.5" aria-hidden /> {loading ? "Đang đối chiếu & thêm lớp..." : "Thêm hàng loạt vào khóa học"}
        </Button>
      </form>

      {err && <Alert tone="error">{err}</Alert>}

      {result && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
          <p className="flex items-center gap-1.5 font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            Đã quét {result.totalScanned} email: thêm mới <strong>{result.added.length}</strong> sinh viên · đã có trong lớp{" "}
            <strong>{result.alreadyEnrolled.length}</strong>.
          </p>
          {result.missingAccounts.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-950">
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden />
                {result.missingAccounts.length} email chưa có tài khoản trên hệ thống (đã gửi thông báo vào mục Thông báo của giảng viên):
              </p>
              <p className="mt-1 font-mono text-[11px]">{result.missingAccounts.join(", ")}</p>
            </div>
          )}
          {result.invalidAccounts.length > 0 && (
            <p className="text-rose-700">
              Không hợp lệ ({result.invalidAccounts.length}): {result.invalidAccounts.map((x) => `${x.email} (${x.reason})`).join("; ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
