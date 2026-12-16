"use client";

import { useState } from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import type { BudgetConfig, BudgetResponse } from "@/lib/activity-schemas";
import { budgetAfterEvent, budgetBalance, budgetBaseline, countWords, formatAmount, parseAmount } from "@/lib/calc";
import { Alert, Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function BudgetActivity({
  activityId,
  config,
  initialResponse,
  initialStatus,
  submissionId,
  canWithdraw,
  readOnly,
  latestFeedbackComment,
}: {
  activityId: string;
  config: BudgetConfig;
  initialResponse: BudgetResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
}) {
  const [val, setVal] = useState<BudgetResponse>(() => {
    if (initialResponse) return initialResponse;
    const init: BudgetResponse["initial"] = {};
    for (const item of config.items) {
      init[item.id] = { amount: item.amount, priority: "", flex: "", reason: "" };
    }
    return {
      initial: init,
      reserve: { amount: 0, purpose: "" },
      explanation: "",
      eventRevealed: false,
      updated: {},
      updatedReserve: { amount: 0, purpose: "" },
      adjustmentNote: "",
    };
  });
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  const update = (next: BudgetResponse) => {
    setVal(next);
    setDirty(true);
  };

  const base = budgetBaseline(config.sources, config.items);
  const after = budgetAfterEvent(config.sources, config.items, config.event);

  const initBal = budgetBalance(base.totalSources, [...config.items.map((i) => val.initial[i.id]?.amount), val.reserve?.amount]);
  const allAfterItems = [...config.items, ...config.event.newItems];
  const updBal = budgetBalance(after.totalSources, [...allAfterItems.map((i) => val.updated[i.id]?.amount), val.updatedReserve?.amount]);

  const wordCount = countWords(val.explanation);
  const outOfRange = wordCount > 0 && (wordCount < config.explanation.minWords || wordCount > config.explanation.maxWords);

  function setInitialField(id: string, field: "amount" | "priority" | "flex" | "reason", raw: string) {
    const cur = val.initial[id] ?? { amount: null, priority: "", flex: "", reason: "" };
    if (field === "amount") {
      const p = parseAmount(raw);
      if (p !== null && Number.isNaN(p)) return;
      update({ ...val, initial: { ...val.initial, [id]: { ...cur, amount: p } } });
    } else {
      update({ ...val, initial: { ...val.initial, [id]: { ...cur, [field]: raw } } });
    }
  }

  function revealEvent() {
    const seeded: BudgetResponse["updated"] = {};
    for (const item of config.items) {
      seeded[item.id] = { amount: val.initial[item.id]?.amount ?? item.amount, action: "Giữ", impact: "" };
    }
    for (const item of config.event.newItems) {
      seeded[item.id] = { amount: item.amount, action: "Giữ", impact: "" };
    }
    update({
      ...val,
      eventRevealed: true,
      updated: Object.keys(val.updated).length ? val.updated : seeded,
      updatedReserve: val.updatedReserve ?? { amount: 0, purpose: "" },
    });
  }

  function setUpdatedField(id: string, field: "amount" | "action" | "impact", raw: string) {
    const cur = val.updated[id] ?? { amount: null, action: "", impact: "" };
    if (field === "amount") {
      const p = parseAmount(raw);
      if (p !== null && Number.isNaN(p)) return;
      update({ ...val, updated: { ...val.updated, [id]: { ...cur, amount: p } } });
    } else {
      update({ ...val, updated: { ...val.updated, [id]: { ...cur, [field]: raw } } });
    }
  }

  return (
    <ActivityShell
      activityId={activityId}
      initialStatus={initialStatus}
      submissionId={submissionId}
      value={val}
      onRestoreDraft={(d) => setVal(d)}
      dirty={dirty}
      onSaved={(s) => {
        setStatus(s);
        setDirty(false);
      }}
      canWithdraw={canWithdraw}
      readOnly={readOnly}
      latestFeedbackComment={latestFeedbackComment}
    >
      <div className="space-y-6">
        {config.intro && (
          <Card className="border-brand-200 bg-brand-50/40">
            <CardBody className="space-y-2 text-sm text-slate-700">
              <p className="whitespace-pre-wrap">{config.intro}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {config.sources.map((s) => (
                  <span key={s.id} className="rounded-lg bg-white px-2.5 py-1 ring-1 ring-slate-200">
                    {s.label}: <strong>{formatAmount(s.amount)}</strong> {config.unit}
                  </span>
                ))}
                <span className="rounded-lg bg-brand-700 px-2.5 py-1 font-semibold text-white">
                  Tổng nguồn ban đầu: {formatAmount(base.totalSources)} {config.unit}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Tổng các khoản đã nêu trước dự phòng: <strong>{formatAmount(base.totalItems)}</strong> · Phần chưa phân bổ trước sự kiện:{" "}
                <strong>{formatAmount(base.unallocated)}</strong> {config.unit}.
              </p>
            </CardBody>
          </Card>
        )}

        {/* BƯỚC 1 */}
        <Card>
          <CardBody className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Bước 1: Lập ngân sách ban đầu ({config.unit})</h2>
              <p className="text-xs text-slate-500">Xác định dự kiến, mức ưu tiên, tính linh hoạt và lý do. Bạn tự chọn phân bổ hoặc để lại phần chưa phân bổ.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs">
                    <th className="border border-slate-200 px-2.5 py-2 text-left">Khoản mục</th>
                    <th className="border border-slate-200 px-2.5 py-2 text-right w-32">Dự kiến ({config.unit})</th>
                    <th className="border border-slate-200 px-2.5 py-2 text-left w-36">Ưu tiên</th>
                    <th className="border border-slate-200 px-2.5 py-2 text-left w-40">Mức linh hoạt</th>
                    <th className="border border-slate-200 px-2.5 py-2 text-left">Lý do</th>
                  </tr>
                </thead>
                <tbody>
                  {config.items.map((item) => {
                    const row = val.initial[item.id] ?? { amount: item.amount, priority: "", flex: "", reason: "" };
                    return (
                      <tr key={item.id}>
                        <td className="border border-slate-200 px-2.5 py-2">
                          <p className="font-medium text-slate-900">{item.label}</p>
                          {item.note && <p className="text-xs text-slate-500">{item.note}</p>}
                        </td>
                        <td className="border border-slate-200 px-2 py-2">
                          <Input
                            disabled={locked}
                            inputMode="numeric"
                            aria-label={`Dự kiến ${item.label}`}
                            value={row.amount ?? ""}
                            onChange={(e) => setInitialField(item.id, "amount", e.target.value)}
                            className="text-right font-mono text-xs"
                          />
                        </td>
                        <td className="border border-slate-200 px-2 py-2">
                          <Select
                            disabled={locked}
                            aria-label={`Ưu tiên ${item.label}`}
                            value={row.priority}
                            onChange={(e) => setInitialField(item.id, "priority", e.target.value)}
                            className="text-xs"
                          >
                            <option value="">-- Chọn --</option>
                            {config.priorities.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </Select>
                        </td>
                        <td className="border border-slate-200 px-2 py-2">
                          <Input
                            disabled={locked}
                            maxLength={100}
                            value={row.flex}
                            onChange={(e) => setInitialField(item.id, "flex", e.target.value)}
                            placeholder="Ít / Trung bình / Cao"
                            className="text-xs"
                          />
                        </td>
                        <td className="border border-slate-200 px-2 py-2">
                          <Input
                            disabled={locked}
                            maxLength={400}
                            value={row.reason}
                            onChange={(e) => setInitialField(item.id, "reason", e.target.value)}
                            placeholder="Căn cứ dữ kiện tình huống..."
                            className="text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-brand-50/40">
                    <td className="border border-slate-200 px-2.5 py-2 font-medium">{config.reserveLabel}</td>
                    <td className="border border-slate-200 px-2 py-2">
                      <Input
                        disabled={locked}
                        inputMode="numeric"
                        aria-label={config.reserveLabel}
                        value={val.reserve?.amount ?? ""}
                        onChange={(e) => {
                          const p = parseAmount(e.target.value);
                          if (p !== null && Number.isNaN(p)) return;
                          update({ ...val, reserve: { ...val.reserve, amount: p } });
                        }}
                        className="text-right font-mono text-xs"
                      />
                    </td>
                    <td colSpan={3} className="border border-slate-200 px-2 py-2">
                      <Input
                        disabled={locked}
                        maxLength={300}
                        value={val.reserve?.purpose ?? ""}
                        onChange={(e) => update({ ...val, reserve: { ...val.reserve, purpose: e.target.value } })}
                        placeholder="Mục đích của khoản dự phòng/mục tiêu (hoặc ghi rõ để chưa phân bổ)..."
                        className="text-xs"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className={`rounded-xl border p-3 text-sm ${initBal.balanced ? "border-emerald-200 bg-emerald-50/60" : "border-rose-300 bg-rose-50"}`}>
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <span>
                  Tổng nguồn: <strong>{formatAmount(base.totalSources)}</strong> {config.unit}
                </span>
                <span>
                  Tổng phân bổ: <strong>{formatAmount(initBal.allocated)}</strong> {config.unit}
                </span>
                <span>
                  Phần còn lại: <strong className={initBal.balanced ? "text-emerald-800" : "text-rose-700"}>{formatAmount(initBal.remaining)}</strong>{" "}
                  {config.unit}
                </span>
              </div>
              {!initBal.balanced && (
                <p className="mt-1 text-xs font-medium text-rose-800">
                  Kế hoạch chưa cân đối: tổng phân bổ đang vượt tổng nguồn {formatAmount(-initBal.remaining)} {config.unit}.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <Label htmlFor="bud-exp" className="mb-0">
                  {config.explanation.prompt}
                </Label>
                <span className={`text-xs font-medium ${outOfRange ? "text-amber-700" : "text-slate-500"}`}>
                  {wordCount} từ (gợi ý {config.explanation.minWords}–{config.explanation.maxWords} từ)
                </span>
              </div>
              <Textarea
                id="bud-exp"
                disabled={locked}
                maxLength={3000}
                value={val.explanation}
                onChange={(e) => update({ ...val, explanation: e.target.value })}
                placeholder="Giải thích ba ưu tiên của An dựa trên thông tin đã cho..."
              />
            </div>
          </CardBody>
        </Card>

        {/* BƯỚC 2 */}
        {!val.eventRevealed ? (
          <Card className="border-amber-200 bg-amber-50/40">
            <CardBody className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 font-semibold text-amber-950">
                  <Sparkles className="h-5 w-5" aria-hidden /> Bước 2: Nhận sự kiện phát sinh
                </h2>
                <p className="mt-1 text-sm text-amber-900">
                  Sau khi hoàn thành bản ngân sách ban đầu, bấm nút bên cạnh để mở tình huống giảm thu và chi phát sinh.
                </p>
              </div>
              <Button disabled={locked} onClick={revealEvent}>
                Mở sự kiện phát sinh
              </Button>
            </CardBody>
          </Card>
        ) : (
          <Card className="border-amber-200">
            <CardBody className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <h2 className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-5 w-5" aria-hidden /> Bước 2: Sự kiện phát sinh & điều chỉnh ngân sách
                </h2>
                <p className="mt-1">{config.event.description}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs">
                  <span className="rounded bg-white px-2 py-1">
                    Nguồn mới: <strong>{formatAmount(after.totalSources)}</strong> {config.unit}
                  </span>
                  <span className="rounded bg-white px-2 py-1">
                    Các khoản ban đầu + phát sinh: <strong>{formatAmount(after.totalItems)}</strong> {config.unit}
                  </span>
                  <span className="rounded bg-rose-100 px-2 py-1 font-semibold text-rose-800">
                    Chênh lệch trước điều chỉnh: vượt {formatAmount(after.gap)} {config.unit}
                  </span>
                </div>
                <p className="mt-2 text-xs text-amber-900">
                  Không có đáp án duy nhất. Bạn tự đề xuất phương án điều chỉnh phù hợp và nêu rõ tác động (hệ thống không gợi ý khoản phải cắt).
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-xs">
                      <th className="border border-slate-200 px-2.5 py-2 text-left">Khoản mục</th>
                      <th className="border border-slate-200 px-2.5 py-2 text-right w-28">Ban đầu</th>
                      <th className="border border-slate-200 px-2.5 py-2 text-right w-32">Sau phát sinh ({config.unit})</th>
                      <th className="border border-slate-200 px-2.5 py-2 text-left w-32">Hành động</th>
                      <th className="border border-slate-200 px-2.5 py-2 text-left">Tác động / ghi chú</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allAfterItems.map((item) => {
                      const iniAmt = val.initial[item.id]?.amount;
                      const upd = val.updated[item.id] ?? { amount: item.amount, action: "Giữ", impact: "" };
                      const isNew = config.event.newItems.some((n) => n.id === item.id);
                      return (
                        <tr key={item.id} className={isNew ? "bg-amber-50/40" : ""}>
                          <td className="border border-slate-200 px-2.5 py-2 font-medium">
                            {item.label} {isNew && <span className="text-xs text-amber-700">(phát sinh)</span>}
                          </td>
                          <td className="border border-slate-200 px-2.5 py-2 text-right font-mono text-xs text-slate-500">
                            {isNew ? "—" : formatAmount(iniAmt)}
                          </td>
                          <td className="border border-slate-200 px-2 py-2">
                            <Input
                              disabled={locked}
                              inputMode="numeric"
                              aria-label={`Sau phát sinh ${item.label}`}
                              value={upd.amount ?? ""}
                              onChange={(e) => setUpdatedField(item.id, "amount", e.target.value)}
                              className="text-right font-mono text-xs"
                            />
                          </td>
                          <td className="border border-slate-200 px-2 py-2">
                            <Select
                              disabled={locked}
                              aria-label={`Hành động ${item.label}`}
                              value={upd.action}
                              onChange={(e) => setUpdatedField(item.id, "action", e.target.value)}
                              className="text-xs"
                            >
                              {config.actions.map((a) => (
                                <option key={a} value={a}>
                                  {a}
                                </option>
                              ))}
                            </Select>
                          </td>
                          <td className="border border-slate-200 px-2 py-2">
                            <Input
                              disabled={locked}
                              maxLength={400}
                              value={upd.impact}
                              onChange={(e) => setUpdatedField(item.id, "impact", e.target.value)}
                              placeholder="Tác động có thể có..."
                              className="text-xs"
                            />
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-brand-50/40">
                      <td className="border border-slate-200 px-2.5 py-2 font-medium">{config.reserveLabel}</td>
                      <td className="border border-slate-200 px-2.5 py-2 text-right font-mono text-xs text-slate-500">
                        {formatAmount(val.reserve?.amount)}
                      </td>
                      <td className="border border-slate-200 px-2 py-2">
                        <Input
                          disabled={locked}
                          inputMode="numeric"
                          aria-label={`Sau phát sinh ${config.reserveLabel}`}
                          value={val.updatedReserve?.amount ?? ""}
                          onChange={(e) => {
                            const p = parseAmount(e.target.value);
                            if (p !== null && Number.isNaN(p)) return;
                            update({ ...val, updatedReserve: { ...val.updatedReserve, amount: p } });
                          }}
                          className="text-right font-mono text-xs"
                        />
                      </td>
                      <td colSpan={2} className="border border-slate-200 px-2 py-2">
                        <Input
                          disabled={locked}
                          maxLength={300}
                          value={val.updatedReserve?.purpose ?? ""}
                          onChange={(e) => update({ ...val, updatedReserve: { ...val.updatedReserve, purpose: e.target.value } })}
                          placeholder="Ghi chú khoản dự phòng/mục tiêu sau điều chỉnh..."
                          className="text-xs"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className={`rounded-xl border p-3 text-sm ${updBal.balanced ? "border-emerald-200 bg-emerald-50/60" : "border-rose-300 bg-rose-50"}`}>
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <span>
                    Nguồn mới: <strong>{formatAmount(after.totalSources)}</strong> {config.unit}
                  </span>
                  <span>
                    Tổng sau điều chỉnh: <strong>{formatAmount(updBal.allocated)}</strong> {config.unit}
                  </span>
                  <span>
                    Phần còn lại: <strong className={updBal.balanced ? "text-emerald-800" : "text-rose-700"}>{formatAmount(updBal.remaining)}</strong>{" "}
                    {config.unit}
                  </span>
                </div>
                {!updBal.balanced && (
                  <Alert tone="error" className="mt-2">
                    Kế hoạch sau điều chỉnh vẫn vượt nguồn {formatAmount(-updBal.remaining)} {config.unit}. Hãy xem lại các khoản linh hoạt.
                  </Alert>
                )}
              </div>

              <div>
                <Label htmlFor="bud-adj">Giải thích phương án điều chỉnh & kiểm tra tổng</Label>
                <Textarea
                  id="bud-adj"
                  disabled={locked}
                  maxLength={3000}
                  value={val.adjustmentNote}
                  onChange={(e) => update({ ...val, adjustmentNote: e.target.value })}
                  placeholder="Nêu rõ khoản được giữ, giảm, hoãn hoặc thay thế cùng tác động có thể có..."
                />
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </ActivityShell>
  );
}
