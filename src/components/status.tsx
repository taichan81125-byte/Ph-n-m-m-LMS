import { CheckCircle2, Circle, Clock, FileEdit, RotateCcw, Send, ShieldCheck } from "lucide-react";
import type { ProgressStatus, SubmissionStatus } from "@prisma/client";
import { Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus | null | undefined }) {
  switch (status) {
    case "DRAFT":
      return (
        <Badge tone="amber">
          <FileEdit className="h-3 w-3" aria-hidden /> Bản nháp
        </Badge>
      );
    case "SUBMITTED":
      return (
        <Badge tone="sky">
          <Send className="h-3 w-3" aria-hidden /> Đã nộp
        </Badge>
      );
    case "RETURNED":
      return (
        <Badge tone="rose">
          <RotateCcw className="h-3 w-3" aria-hidden /> Cần chỉnh sửa
        </Badge>
      );
    case "GRADED":
      return (
        <Badge tone="emerald">
          <CheckCircle2 className="h-3 w-3" aria-hidden /> Đã chấm
        </Badge>
      );
    default:
      return (
        <Badge tone="slate">
          <Circle className="h-3 w-3" aria-hidden /> Chưa bắt đầu
        </Badge>
      );
  }
}

export function ModuleStatusBadge({ status }: { status: ProgressStatus | string }) {
  if (status === "COMPLETED")
    return (
      <Badge tone="emerald">
        <CheckCircle2 className="h-3 w-3" aria-hidden /> Hoàn thành
      </Badge>
    );
  if (status === "IN_PROGRESS")
    return (
      <Badge tone="amber">
        <Clock className="h-3 w-3" aria-hidden /> Đang học
      </Badge>
    );
  return (
    <Badge tone="slate">
      <Circle className="h-3 w-3" aria-hidden /> Chưa bắt đầu
    </Badge>
  );
}

export function ProgressBar({ percent, label, className }: { percent: number; label?: string; className?: string }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className={className}>
      <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
        <span>{label ?? "Tiến độ"}</span>
        <span className="font-semibold text-slate-800">{p}%</span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={p}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Tiến độ"}
      >
        <div className={cn("h-full rounded-full bg-brand-600 transition-all")} style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

export function PrivacyNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900" role="note">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
      <div>
        <p className="font-semibold">Dùng dữ liệu giả định</p>
        {!compact && (
          <p className="mt-0.5">
            Bạn có thể hoàn thành bài bằng dữ liệu giả định. Không đưa tên ngân hàng, số tài khoản, mã giao dịch, thông tin đăng nhập
            hoặc dữ liệu của người khác vào bài nộp. Không cần chia sẻ thu nhập, số dư hay giao dịch thật.
          </p>
        )}
      </div>
    </div>
  );
}
