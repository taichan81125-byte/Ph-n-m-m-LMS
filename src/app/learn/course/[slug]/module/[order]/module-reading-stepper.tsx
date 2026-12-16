"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, Lightbulb, XCircle } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui";
import { MarkReadButton } from "./mark-read-button";

type Section = { title: string; body: string };

type QuickCheck = {
  question: string;
  options: string[];
  correctIdx: number;
  explanation: string;
  takeaway: string;
};

const QUICK_CHECKS: Record<number, QuickCheck> = {
  1: {
    question: "Kiểm tra nhanh: Một mục tiêu học tập có thể đánh giá được cần có yếu tố nào?",
    options: [
      "Hành động quan sát được, sản phẩm cụ thể và bối cảnh áp dụng",
      "Chỉ cần ghi “em muốn hiểu thêm về quản lý chi tiêu”",
      "Con số tiết kiệm bắt buộc phải đạt trong tháng",
    ],
    correctIdx: 0,
    explanation: "Mục tiêu tốt nêu rõ hành động + sản phẩm + bối cảnh để tự kiểm tra vào cuối khóa.",
    takeaway: "Quản lý chi tiêu bắt đầu từ việc quan sát dòng tiền và đặt mục tiêu có thể kiểm tra — luôn dùng dữ liệu giả định an toàn.",
  },
  2: {
    question: "Kiểm tra nhanh: Vì sao cùng một khoản chi có thể là Nhu cầu với người này nhưng là Mong muốn với người khác?",
    options: [
      "Vì bối cảnh học tập, nơi ở, lịch trình và mục đích sử dụng khác nhau",
      "Vì mỗi khoản chi chỉ có một nhãn cố định đúng/sai duy nhất",
      "Vì phụ thuộc hoàn toàn vào giá tiền cao hay thấp",
    ],
    correctIdx: 0,
    explanation: "Phân loại khoản chi luôn gắn với bối cảnh thực tế thay vì gán nhãn tốt/xấu cố định.",
    takeaway: "Kết hợp cả 2 trục (Mục đích & Thời gian) giúp bạn nhìn rõ khoản nào cố định và khoản nào có biên độ linh hoạt.",
  },
  3: {
    question: "Kiểm tra nhanh: Nhận xét nào sau đây thể hiện đúng nguyên tắc đọc sổ theo dõi thu–chi?",
    options: [
      "Trích dẫn nhiều dòng dữ liệu cụ thể, không khái quát thói quen từ 1 giao dịch đơn lẻ",
      "Chỉ nhìn 1 lần đi cà phê để kết luận thói quen chi tiêu cả năm",
      "Gộp chung các khoản thu và chi vào một cột số tiền duy nhất",
    ],
    correctIdx: 0,
    explanation: "Quan sát khoa học dựa trên nhiều dòng dữ liệu nhất quán và tách bạch Thu – Chi.",
    takeaway: "Bảng theo dõi đơn giản + tên nhóm nhất quán là nền tảng dữ liệu vững chắc để lập ngân sách.",
  },
  4: {
    question: "Kiểm tra nhanh: Khi tổng phân bổ vượt tổng nguồn tiền (phần còn lại âm), bước xử lý đúng là gì?",
    options: [
      "Rà soát lại giả định nguồn thu, thứ tự ưu tiên và điều chỉnh các khoản linh hoạt",
      "Bỏ qua khoản phát sinh để bảng trông cân đối",
      "Áp dụng cứng nhắc một tỷ lệ cố định bất chấp hoàn cảnh",
    ],
    correctIdx: 0,
    explanation: "Ngân sách là công cụ linh hoạt: cập nhật cả nguồn thu lẫn khoản chi và giải thích rõ tác động khi điều chỉnh.",
    takeaway: "Luôn kiểm tra cân đối: Tổng nguồn − Tổng phân bổ ≥ 0, và ghi rõ mục đích phần còn lại.",
  },
  5: {
    question: "Kiểm tra nhanh: Nếu thực tế chi tiêu lệch so với dự kiến ban đầu, ta nên nhìn nhận thế nào?",
    options: [
      "Dùng câu hỏi mô tả để tìm nguyên nhân và cải thiện ước tính cho kỳ tiếp theo",
      "Kết luận kế hoạch đã thất bại hoàn toàn và ngừng theo dõi",
      "So sánh số tiền của mình với bạn bè trong lớp",
    ],
    correctIdx: 0,
    explanation: "Sai khác là dữ liệu quý giúp học hỏi và điều chỉnh giả định, không phải thất bại.",
    takeaway: "Kế hoạch duy trì 2 tuần càng nhỏ, cụ thể và vừa sức thì càng dễ hình thành thói quen bền vững.",
  },
};

function splitReadingSections(md: string): Section[] {
  const parts = md.split(/\n(?=##\s+)/).map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 1) return [{ title: "Nội dung chính", body: md }];
  return parts.map((part, idx) => {
    const firstNewline = part.indexOf("\n");
    if (part.startsWith("## ") && firstNewline > 0) {
      return {
        title: part.slice(3, firstNewline).trim(),
        body: part.slice(firstNewline + 1).trim(),
      };
    }
    return { title: `Phần ${idx + 1}`, body: part };
  });
}

export function ModuleReadingStepper({
  moduleId,
  moduleOrder,
  readingContent,
  caseContent,
  alreadyRead,
  isStaff,
}: {
  moduleId: string;
  moduleOrder: number;
  readingContent: string;
  caseContent: string;
  alreadyRead: boolean;
  isStaff: boolean;
}) {
  const sections = splitReadingSections(readingContent);
  const allParts: Section[] = caseContent.trim()
    ? [...sections, { title: "Tình huống & Dữ liệu mẫu", body: caseContent }]
    : sections;

  const [idx, setIdx] = useState(0);
  const [visited, setVisited] = useState<Set<number>>(() => new Set(alreadyRead ? allParts.map((_, i) => i) : [0]));
  const [picked, setPicked] = useState<number | null>(null);

  function go(nextIdx: number) {
    const bounded = Math.max(0, Math.min(allParts.length - 1, nextIdx));
    setIdx(bounded);
    setVisited((prev) => new Set(prev).add(bounded));
  }

  const allVisited = visited.size >= allParts.length;
  const current = allParts[idx];
  const qc = QUICK_CHECKS[moduleOrder];

  return (
    <div className="space-y-5">
      {allParts.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          {allParts.map((sec, i) => {
            const active = i === idx;
            const seen = visited.has(i);
            return (
              <button
                key={sec.title + i}
                type="button"
                onClick={() => go(i)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-150 ${
                  active
                    ? "bg-brand-700 text-white shadow-xs"
                    : seen
                      ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {seen && !active && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />}
                <span>
                  {i + 1}. {sec.title}
                </span>
              </button>
            );
          })}
          <span className="ml-auto text-xs font-medium text-slate-500">
            Đã đọc {visited.size}/{allParts.length} phần
          </span>
        </div>
      )}

      <div key={idx} className="animate-page-in min-h-[160px]">
        {allParts.length > 1 && <h3 className="mb-2 text-base font-bold text-brand-900">{current.title}</h3>}
        <Markdown>{current.body}</Markdown>
      </div>

      {/* Điểm nhấn ghi nhớ & Câu hỏi tự kiểm tra tương tác ở phần cuối */}
      {qc && idx === allParts.length - 1 && (
        <div className="animate-pop-in space-y-3 rounded-2xl border border-brand-200 bg-brand-50/50 p-4 sm:p-5">
          <div className="flex items-start gap-2.5 text-xs text-brand-950">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
            <p>
              <strong>Ghi nhớ cốt lõi:</strong> {qc.takeaway}
            </p>
          </div>
          <div className="border-t border-brand-200/70 pt-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <HelpCircle className="h-4 w-4 text-brand-700" aria-hidden /> {qc.question}
            </p>
            <div className="mt-2.5 grid gap-2">
              {qc.options.map((opt, i) => {
                const isSel = picked === i;
                const isRight = i === qc.correctIdx;
                let cls = "border-slate-200 bg-white hover:border-brand-400";
                if (picked !== null) {
                  if (isRight) cls = "border-emerald-500 bg-emerald-50 text-emerald-950";
                  else if (isSel) cls = "border-rose-400 bg-rose-50 text-rose-950";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPicked(i)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${cls}`}
                  >
                    <span>{opt}</span>
                    {picked !== null && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />}
                    {picked !== null && isSel && !isRight && <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden />}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <p className={`mt-2 text-xs font-medium ${picked === qc.correctIdx ? "text-emerald-800" : "text-amber-800"}`}>
                {picked === qc.correctIdx ? "Chính xác! " : "Gợi ý: "}
                {qc.explanation}
              </p>
            )}
          </div>
        </div>
      )}

      {allParts.length > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <Button variant="outline" size="sm" disabled={idx === 0} onClick={() => go(idx - 1)}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Phần trước
          </Button>
          {idx < allParts.length - 1 ? (
            <Button size="sm" onClick={() => go(idx + 1)}>
              Đọc phần tiếp theo <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Button>
          ) : (
            <span className="text-xs font-medium text-emerald-700">Bạn đã đến phần cuối của học liệu</span>
          )}
        </div>
      )}

      {!isStaff && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
          <p className="text-xs text-slate-600">
            {allVisited
              ? "Bạn đã xem hết các phần học liệu. Bấm xác nhận để ghi nhận hoàn thành phần đọc."
              : `Hãy xem hết tất cả ${allParts.length} phần học liệu ở trên trước khi xác nhận hoàn thành.`}
          </p>
          {allVisited || alreadyRead ? (
            <MarkReadButton moduleId={moduleId} alreadyRead={alreadyRead} />
          ) : (
            <Button size="sm" variant="outline" disabled>
              Còn {allParts.length - visited.size} phần chưa đọc
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
