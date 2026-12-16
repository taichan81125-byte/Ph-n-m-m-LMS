"use client";

import { useState, useTransition } from "react";
import { Award, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import { getCriterionLevels, type Rubric } from "@/lib/activity-schemas";
import { giveFeedbackAction } from "@/app/actions/instructor";
import { Alert, Badge, Button, Card, CardBody, Input, Label, Textarea } from "@/components/ui";

function getGradeRank(pct: number) {
  if (pct >= 90) return { label: "Xuất sắc", tone: "emerald" as const };
  if (pct >= 80) return { label: "Giỏi", tone: "brand" as const };
  if (pct >= 65) return { label: "Khá", tone: "sky" as const };
  if (pct >= 50) return { label: "Đạt yêu cầu", tone: "amber" as const };
  return { label: "Cần chỉnh sửa", tone: "rose" as const };
}

export function GradingPanel({
  submissionId,
  rubric,
  maxScore,
  initialRubric,
  initialScore,
  initialComment,
}: {
  submissionId: string;
  rubric: Rubric | null;
  maxScore: number | null;
  initialRubric: Record<string, number> | null;
  initialScore: number | null;
  initialComment: string;
}) {
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const r of rubric ?? []) out[r.id] = initialRubric?.[r.id] ?? r.maxPoints;
    return out;
  });
  const [manualScore, setManualScore] = useState<string>(initialScore != null ? String(initialScore) : "");
  const [comment, setComment] = useState(initialComment);
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const rubricTotal = rubric ? rubric.reduce((acc, r) => acc + (scores[r.id] ?? 0), 0) : null;
  const rubricMax = rubric ? rubric.reduce((acc, r) => acc + r.maxPoints, 0) : null;
  const pct = rubricTotal != null && rubricMax ? Math.round((rubricTotal / rubricMax) * 100) : 0;
  const scale10 = rubricTotal != null && rubricMax ? ((rubricTotal / rubricMax) * 10).toFixed(1) : null;
  const rank = getGradeRank(pct);

  function generateDraftFeedback() {
    if (!rubric || rubric.length === 0) return;
    const strong: string[] = [];
    const improve: string[] = [];
    for (const r of rubric) {
      const pts = scores[r.id] ?? 0;
      const ratio = pts / r.maxPoints;
      if (ratio >= 0.75) strong.push(`${r.title} (${pts}/${r.maxPoints}đ)`);
      else improve.push(`${r.title} (${pts}/${r.maxPoints}đ)`);
    }
    const lines = [
      `1. Điểm làm tốt: ${strong.length ? strong.join("; ") + "." : "Sinh viên đã nỗ lực hoàn thành các phần cơ bản của bài tập."}`,
      `2. Điểm cần cải thiện: ${improve.length ? improve.join("; ") + "." : "Bài làm đáp ứng tốt tất cả các tiêu chí đánh giá."}`,
      `3. Gợi ý bước tiếp theo: ${
        improve.length
          ? "Hãy rà soát lại các tiêu chí còn thiếu dẫn chứng/lập luận ở trên để củng cố kỹ năng trước khi sang module tiếp theo."
          : "Phát huy cách lập luận có căn cứ này và tiếp tục thực hành ở module kế tiếp."
      }`,
    ];
    setComment(lines.join("\n"));
  }

  function submit(decision: "GRADED" | "RETURNED") {
    setMsg(null);
    start(async () => {
      const scoreVal = rubric ? rubricTotal : manualScore.trim() === "" ? null : Number(manualScore);
      const res = await giveFeedbackAction({
        submissionId,
        decision,
        score: scoreVal,
        rubricResult: rubric ? scores : null,
        comment,
      });
      setMsg(res.ok ? { type: "success", text: res.message ?? "Đã lưu." } : { type: "error", text: res.error });
    });
  }

  return (
    <Card className="border-brand-200">
      <CardBody className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Award className="h-5 w-5 text-brand-700" aria-hidden /> Ma trận Rubric chấm điểm & Phản hồi sư phạm
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Chọn mức chất lượng tương ứng với minh chứng trong bài làm của sinh viên. Hệ thống tự quy đổi thang 10 và xếp loại.
            </p>
          </div>
          {rubric && rubric.length > 0 && (
            <div className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-right">
              <div>
                <p className="text-[11px] font-medium text-slate-500">Tổng điểm Rubric</p>
                <p className="text-lg font-bold text-brand-900">
                  {rubricTotal}/{rubricMax} <span className="text-xs font-semibold text-brand-700">({scale10}/10)</span>
                </p>
              </div>
              <Badge tone={rank.tone}>{rank.label}</Badge>
            </div>
          )}
        </div>

        {rubric && rubric.length > 0 ? (
          <div className="space-y-4">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-brand-700 transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>

            {rubric.map((r, idx) => {
              const levels = getCriterionLevels(r);
              const currentPts = scores[r.id] ?? 0;
              return (
                <div key={r.id} className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        Tiêu chí {idx + 1}: {r.title}
                      </p>
                      {r.description && <p className="text-xs text-slate-500">{r.description}</p>}
                    </div>
                    <Badge tone="brand">
                      {currentPts} / {r.maxPoints} điểm
                    </Badge>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {levels.map((lv) => {
                      const active = currentPts === lv.points;
                      return (
                        <button
                          key={lv.points + lv.label}
                          type="button"
                          onClick={() => setScores({ ...scores, [r.id]: lv.points })}
                          aria-pressed={active}
                          className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-all duration-150 ${
                            active
                              ? "border-brand-700 bg-brand-50 ring-2 ring-brand-200"
                              : "border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-xs font-bold ${active ? "text-brand-900" : "text-slate-800"}`}>{lv.label}</span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                                active ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {lv.points}đ
                            </span>
                          </div>
                          <p className="mt-1.5 text-[11px] leading-4 text-slate-600">{lv.descriptor}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="max-w-xs">
            <Label htmlFor="man-score">Điểm (tùy chọn{maxScore ? `, tối đa ${maxScore}` : ""})</Label>
            <Input
              id="man-score"
              type="number"
              min={0}
              max={maxScore ?? 100}
              value={manualScore}
              onChange={(e) => setManualScore(e.target.value)}
              placeholder="VD: 9"
            />
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="fb-comment" className="mb-0">
              Nhận xét sư phạm gửi sinh viên
            </Label>
            {rubric && rubric.length > 0 && (
              <Button variant="secondary" size="sm" onClick={generateDraftFeedback}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden /> Gợi ý nhận xét từ Rubric
              </Button>
            )}
          </div>
          <Textarea
            id="fb-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={4000}
            placeholder="1. Điểm làm tốt: ...&#10;2. Điểm cần cải thiện: ...&#10;3. Gợi ý bước tiếp theo: ..."
            className="min-h-[120px]"
          />
        </div>

        {msg && <Alert tone={msg.type}>{msg.text}</Alert>}

        <div className="flex flex-wrap gap-2">
          <Button disabled={pending} onClick={() => submit("GRADED")}>
            <CheckCircle2 className="h-4 w-4" aria-hidden /> Lưu điểm Rubric & Chấm xong
          </Button>
          <Button variant="outline" disabled={pending} onClick={() => submit("RETURNED")}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Trả bài để sinh viên sửa
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
