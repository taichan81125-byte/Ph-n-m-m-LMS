import { Download, FileText } from "lucide-react";
import type { ActivityType } from "@prisma/client";
import { getCriterionLevels, type AssignmentResponse, type BudgetConfig, type BudgetResponse, type ClassificationConfig, type ClassificationResponse, type LedgerConfig, type LedgerResponse, type ReflectionConfig, type ReflectionResponse, type Rubric, type ShortAnswerConfig, type ShortAnswerResponse, type SurveyConfig, type SurveyResponse } from "@/lib/activity-schemas";
import { budgetAfterEvent, budgetBalance, budgetBaseline, checkLedgerTotals, formatAmount } from "@/lib/calc";
import { Badge, Card, CardBody } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export function SubmissionContentView({
  type,
  config,
  response,
  attachments,
}: {
  type: ActivityType;
  config: unknown;
  response: unknown;
  attachments?: Array<{ id: string; fileName: string; sizeBytes: number }>;
}) {
  if (!response || typeof response !== "object") {
    return <p className="text-sm text-slate-500">Chưa có nội dung bài nộp.</p>;
  }

  switch (type) {
    case "SURVEY": {
      const c = config as SurveyConfig;
      const r = response as SurveyResponse;
      return (
        <div className="space-y-4 text-sm">
          {c.privacyConfirm && (
            <p className="text-xs text-slate-600">
              Xác nhận quy tắc riêng tư: <strong>{r.privacyConfirmed ? "Đã xác nhận ✓" : "Chưa xác nhận"}</strong>
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-3 py-2 text-left">Phát biểu</th>
                  <th className="border border-slate-200 px-3 py-2 text-center w-28">Mức ({c.scale.min}–{c.scale.max})</th>
                </tr>
              </thead>
              <tbody>
                {c.items.map((item) => (
                  <tr key={item.id}>
                    <td className="border border-slate-200 px-3 py-2">{item.text}</td>
                    <td className="border border-slate-200 px-3 py-2 text-center font-semibold">{r.ratings?.[item.id] ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {c.openQuestions?.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900">Phản hồi ngắn</h3>
              {c.openQuestions.map((q) => (
                <div key={q.id} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-medium text-slate-600">{q.text}</p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-800">{r.answers?.[q.id] || "—"}</p>
                </div>
              ))}
            </div>
          )}
          {c.goal?.enabled && (
            <div className="rounded-lg border border-brand-200 bg-brand-50/40 p-3">
              <p className="text-xs font-semibold text-brand-900">Mục tiêu học tập cá nhân</p>
              <p className="mt-1 whitespace-pre-wrap text-slate-800">{r.goal || "—"}</p>
            </div>
          )}
        </div>
      );
    }

    case "CLASSIFICATION": {
      const c = config as ClassificationConfig;
      const r = response as ClassificationResponse;
      const itemLabel = (id: string) => c.items.find((i) => i.id === id)?.label ?? id;
      return (
        <div className="space-y-4 text-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-2.5 py-2 text-left">Khoản mục</th>
                  {c.axes.map((a) => (
                    <th key={a.id} className="border border-slate-200 px-2.5 py-2 text-left">
                      {a.label}
                    </th>
                  ))}
                  <th className="border border-slate-200 px-2.5 py-2 text-left">Lý do</th>
                  {c.adjustColumn && <th className="border border-slate-200 px-2.5 py-2 text-left">Lựa chọn điều chỉnh</th>}
                </tr>
              </thead>
              <tbody>
                {c.items.map((item) => {
                  const row = r.rows?.[item.id];
                  return (
                    <tr key={item.id}>
                      <td className="border border-slate-200 px-2.5 py-2 font-medium">
                        {item.label} {item.amount != null ? `(${formatAmount(item.amount)})` : ""}
                      </td>
                      {c.axes.map((a) => (
                        <td key={a.id} className="border border-slate-200 px-2.5 py-2">
                          {row?.axes?.[a.id] || "—"}
                        </td>
                      ))}
                      <td className="border border-slate-200 px-2.5 py-2">{row?.reason || "—"}</td>
                      {c.adjustColumn && <td className="border border-slate-200 px-2.5 py-2">{row?.adjust || "—"}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {r.context?.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900">Giải thích trường hợp phụ thuộc bối cảnh</h3>
              {r.context.map((x, idx) => (
                <div key={idx} className="rounded-lg bg-slate-50 p-3 space-y-1">
                  <p className="font-semibold">{itemLabel(x.itemId)}</p>
                  <p>
                    <strong>Mục đích:</strong> {x.purpose || "—"}
                  </p>
                  <p>
                    <strong>Yếu tố bối cảnh:</strong> {x.factors || "—"}
                  </p>
                  <p>
                    <strong>Thông tin cần biết thêm:</strong> {x.unknowns || "—"}
                  </p>
                </div>
              ))}
            </div>
          )}
          {r.reflection && (
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">Phản tư ngắn</p>
              <p className="mt-1 whitespace-pre-wrap">{r.reflection}</p>
            </div>
          )}
        </div>
      );
    }

    case "LEDGER": {
      const c = config as LedgerConfig;
      const r = response as LedgerResponse;
      const check = checkLedgerTotals(c.transactions, r.totals ?? {});
      return (
        <div className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Tổng thu", val: r.totals?.income, ok: check.income, exp: check.expected.income },
              { label: "Tổng chi", val: r.totals?.expense, ok: check.expense, exp: check.expected.expense },
              { label: "Chênh lệch (thu − chi)", val: r.totals?.diff, ok: check.diff, exp: check.expected.diff },
            ].map((b) => (
              <div key={b.label} className={`rounded-xl border p-3 ${b.ok ? "border-emerald-200 bg-emerald-50/50" : "border-amber-200 bg-amber-50/50"}`}>
                <p className="text-xs text-slate-600">{b.label} ({c.unit})</p>
                <p className="text-lg font-bold">{formatAmount(b.val)}</p>
                <p className="text-xs">{b.ok ? "✓ Khớp dữ liệu mẫu" : `Chuẩn mẫu: ${formatAmount(b.exp)}`}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-2 py-1.5">Ngày</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Giao dịch</th>
                  <th className="border border-slate-200 px-2 py-1.5">Loại</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-right">Số tiền</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Nhóm</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Tính chất</th>
                </tr>
              </thead>
              <tbody>
                {c.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="border border-slate-200 px-2 py-1.5 text-center">{t.day}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{t.label}</td>
                    <td className="border border-slate-200 px-2 py-1.5 text-center">{t.type === "income" ? "Thu" : "Chi"}</td>
                    <td className="border border-slate-200 px-2 py-1.5 text-right">{formatAmount(t.amount)}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{r.rows?.[t.id]?.group || "—"}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{r.rows?.[t.id]?.nature || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {c.observationPrompts?.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Nhận xét từ dữ liệu</h3>
              {c.observationPrompts.map((p, idx) => (
                <div key={idx} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-medium text-slate-600">{p}</p>
                  <p className="mt-1 whitespace-pre-wrap">{r.observations?.[idx] || "—"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    case "BUDGET": {
      const c = config as BudgetConfig;
      const r = response as BudgetResponse;
      const base = budgetBaseline(c.sources, c.items);
      const after = budgetAfterEvent(c.sources, c.items, c.event);
      const initBal = budgetBalance(base.totalSources, [...c.items.map((i) => r.initial?.[i.id]?.amount), r.reserve?.amount]);
      const allAfter = [...c.items, ...c.event.newItems];
      const updBal = budgetBalance(after.totalSources, [...allAfter.map((i) => r.updated?.[i.id]?.amount), r.updatedReserve?.amount]);
      return (
        <div className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-600">Bước 1 – Ngân sách ban đầu (Nguồn: {formatAmount(base.totalSources)} {c.unit})</p>
              <p className="mt-1">
                Tổng phân bổ: <strong>{formatAmount(initBal.allocated)}</strong> · Còn lại:{" "}
                <strong className={initBal.balanced ? "text-emerald-700" : "text-rose-700"}>{formatAmount(initBal.remaining)}</strong>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-600">Bước 2 – Sau phát sinh (Nguồn: {formatAmount(after.totalSources)} {c.unit})</p>
              <p className="mt-1">
                Tổng phân bổ: <strong>{formatAmount(updBal.allocated)}</strong> · Còn lại:{" "}
                <strong className={updBal.balanced ? "text-emerald-700" : "text-rose-700"}>{formatAmount(updBal.remaining)}</strong>
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Khoản mục</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-right">Ban đầu</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Ưu tiên / Linh hoạt</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-right">Sau phát sinh</th>
                  <th className="border border-slate-200 px-2 py-1.5 text-left">Hành động & tác động</th>
                </tr>
              </thead>
              <tbody>
                {allAfter.map((item) => {
                  const ini = r.initial?.[item.id];
                  const upd = r.updated?.[item.id];
                  return (
                    <tr key={item.id}>
                      <td className="border border-slate-200 px-2 py-1.5 font-medium">{item.label}</td>
                      <td className="border border-slate-200 px-2 py-1.5 text-right">{ini ? formatAmount(ini.amount) : "—"}</td>
                      <td className="border border-slate-200 px-2 py-1.5">
                        {ini ? `${ini.priority || "—"} · ${ini.flex || "—"} ${ini.reason ? `(${ini.reason})` : ""}` : "Phát sinh mới"}
                      </td>
                      <td className="border border-slate-200 px-2 py-1.5 text-right">{upd ? formatAmount(upd.amount) : "—"}</td>
                      <td className="border border-slate-200 px-2 py-1.5">
                        {upd ? `${upd.action || "—"} ${upd.impact ? `— ${upd.impact}` : ""}` : "—"}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50">
                  <td className="border border-slate-200 px-2 py-1.5 font-medium">{c.reserveLabel}</td>
                  <td className="border border-slate-200 px-2 py-1.5 text-right">{formatAmount(r.reserve?.amount)}</td>
                  <td className="border border-slate-200 px-2 py-1.5">{r.reserve?.purpose || "—"}</td>
                  <td className="border border-slate-200 px-2 py-1.5 text-right">{formatAmount(r.updatedReserve?.amount)}</td>
                  <td className="border border-slate-200 px-2 py-1.5">{r.updatedReserve?.purpose || "—"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-600">Giải thích ưu tiên (Bước 1)</p>
            <p className="mt-1 whitespace-pre-wrap">{r.explanation || "—"}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-600">Giải thích phương án điều chỉnh (Bước 2)</p>
            <p className="mt-1 whitespace-pre-wrap">{r.adjustmentNote || "—"}</p>
          </div>
        </div>
      );
    }

    case "REFLECTION": {
      const c = config as ReflectionConfig;
      const r = response as ReflectionResponse;
      return (
        <div className="space-y-3 text-sm">
          {c.sections.map((s) => {
            if (s.type === "portfolio") return null;
            const v = r.values?.[s.id];
            return (
              <div key={s.id} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-600">{s.title}</p>
                {s.type === "goalReview" && v && typeof v === "object" && !Array.isArray(v) ? (
                  <div className="mt-1 space-y-1">
                    <p>
                      <strong>Mức đạt:</strong> {(v as { status?: string }).status || "—"}
                    </p>
                    <p className="whitespace-pre-wrap">
                      <strong>Bằng chứng:</strong> {(v as { evidence?: string }).evidence || "—"}
                    </p>
                  </div>
                ) : Array.isArray(v) ? (
                  <ul className="mt-1 list-disc pl-5">
                    {v.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap">{(v as string) || "—"}</p>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case "SHORT_ANSWER": {
      const c = config as ShortAnswerConfig;
      const r = response as ShortAnswerResponse;
      return (
        <div className="space-y-3 text-sm">
          {c.questions.map((q, idx) => (
            <div key={q.id} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">
                Câu {idx + 1}: {q.text}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-slate-800">{r.answers?.[q.id] || "—"}</p>
            </div>
          ))}
        </div>
      );
    }

    case "ASSIGNMENT": {
      const r = response as AssignmentResponse;
      return (
        <div className="space-y-3 text-sm">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Tệp đính kèm</p>
            {attachments && attachments.length > 0 ? (
              <ul className="space-y-2">
                {attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="flex items-center gap-2 font-medium text-slate-800">
                      <FileText className="h-4 w-4 text-brand-700" aria-hidden />
                      {a.fileName}
                    </span>
                    <a
                      href={`/api/attachments/${a.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-brand-700 ring-1 ring-slate-200 hover:bg-brand-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden /> Tải xuống
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500">Không có tệp đính kèm.</p>
            )}
          </div>
          {r?.note && (
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">Ghi chú kèm bài nộp</p>
              <p className="mt-1 whitespace-pre-wrap">{r.note}</p>
            </div>
          )}
        </div>
      );
    }

    default:
      return <p className="text-sm text-slate-600">Hoạt động ôn tập đã được ghi nhận hoàn thành.</p>;
  }
}

export function FeedbackHistory({
  feedback,
  rubric,
}: {
  feedback: Array<{
    id: string;
    score: number | null;
    rubricResult: unknown;
    comment: string;
    decision: string;
    createdAt: Date;
    reviewer: { name: string };
  }>;
  rubric: Rubric | null;
}) {
  if (feedback.length === 0) {
    return (
      <Card>
        <CardBody className="text-sm text-slate-500">Chưa có phản hồi từ giảng viên.</CardBody>
      </Card>
    );
  }
  return (
    <div className="space-y-4">
      {feedback.map((fb) => {
        const scores = (fb.rubricResult as Record<string, number> | null) ?? null;
        return (
          <Card key={fb.id} className={fb.decision === "RETURNED" ? "border-rose-200" : "border-emerald-200"}>
            <CardBody className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{fb.reviewer.name}</span>
                  <Badge tone={fb.decision === "RETURNED" ? "rose" : "emerald"}>
                    {fb.decision === "RETURNED" ? "Trả bài để chỉnh sửa" : "Đã chấm"}
                  </Badge>
                </div>
                <span className="text-xs text-slate-400">{formatDateTime(fb.createdAt)}</span>
              </div>
              {fb.score != null && (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-bold text-brand-900">
                    Điểm: {fb.score}
                    {rubric ? ` / ${rubric.reduce((a, r) => a + r.maxPoints, 0)}` : ""}
                  </p>
                  {rubric && rubric.length > 0 && (
                    <Badge tone="brand">
                      Quy đổi: {((fb.score / rubric.reduce((a, r) => a + r.maxPoints, 0)) * 10).toFixed(1)} / 10
                    </Badge>
                  )}
                </div>
              )}
              {rubric && scores && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="border border-slate-200 px-3 py-2 text-left">Tiêu chí</th>
                        <th className="border border-slate-200 px-3 py-2 text-left">Mức đạt & mô tả</th>
                        <th className="border border-slate-200 px-3 py-2 text-center w-24">Điểm</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rubric.map((r) => {
                        const pts = scores[r.id];
                        const lv = getCriterionLevels(r).find((l) => l.points === pts);
                        return (
                          <tr key={r.id}>
                            <td className="border border-slate-200 px-3 py-2 font-medium text-slate-900">{r.title}</td>
                            <td className="border border-slate-200 px-3 py-2 text-slate-600">
                              {lv ? (
                                <>
                                  <strong className="text-brand-800">{lv.label}:</strong> {lv.descriptor}
                                </>
                              ) : (
                                r.description || "—"
                              )}
                            </td>
                            <td className="border border-slate-200 px-3 py-2 text-center font-bold text-brand-900">
                              {pts ?? "—"} / {r.maxPoints}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              {fb.comment && <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-700">{fb.comment}</p>}
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
