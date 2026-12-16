"use client";

import { useState } from "react";
import { Calculator, Download } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import type { LedgerConfig, LedgerResponse } from "@/lib/activity-schemas";
import { checkLedgerTotals, formatAmount, ledgerGroupTotals, parseAmount, type TotalsCheck } from "@/lib/calc";
import { Alert, Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function LedgerActivity({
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
  config: LedgerConfig;
  initialResponse: LedgerResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
}) {
  const [val, setVal] = useState<LedgerResponse>(() => {
    if (initialResponse) {
      const obs = [...(initialResponse.observations ?? [])];
      while (obs.length < config.observationPrompts.length) obs.push("");
      return { ...initialResponse, observations: obs };
    }
    return { rows: {}, totals: {}, observations: config.observationPrompts.map(() => "") };
  });
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const [check, setCheck] = useState<TotalsCheck | null>(null);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  const update = (next: LedgerResponse) => {
    setVal(next);
    setDirty(true);
  };

  function setRow(txId: string, field: "group" | "nature", v: string) {
    const cur = val.rows[txId] ?? { group: "", nature: "" };
    update({ ...val, rows: { ...val.rows, [txId]: { ...cur, [field]: v } } });
  }

  function setTotal(field: "income" | "expense" | "diff", raw: string) {
    const isNeg = field === "diff" && raw.trim().startsWith("-");
    const parsed = parseAmount(isNeg ? raw.trim().slice(1) : raw);
    if (parsed !== null && Number.isNaN(parsed)) return;
    const num = parsed === null ? null : isNeg ? -parsed : parsed;
    update({ ...val, totals: { ...val.totals, [field]: num } });
  }

  function downloadBlankCsv() {
    const header = "Ngày,Khoản mục,Thu/Chi,Số tiền (nghìn đồng),Nhóm,Tính chất,Ghi chú\n";
    const blob = new Blob(["\uFEFF" + header], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "so-theo-doi-thu-chi-mau-trang.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const groupTotals = ledgerGroupTotals(config.transactions, val.rows);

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
      <div className="space-y-5">
        <Card>
          <CardBody className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900">1. Phân nhóm {config.transactions.length} giao dịch mẫu</h2>
                <p className="text-xs text-slate-500">Đơn vị tiền tệ: {config.unit}. Chọn nhóm nhất quán và tính chất cho từng dòng.</p>
              </div>
              <Button variant="outline" size="sm" onClick={downloadBlankCsv}>
                <Download className="h-4 w-4" aria-hidden /> Tải bản mẫu trắng (CSV)
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs">
                    <th className="border border-slate-200 px-2 py-2">Ngày</th>
                    <th className="border border-slate-200 px-2 py-2 text-left">Giao dịch</th>
                    <th className="border border-slate-200 px-2 py-2">Thu/Chi</th>
                    <th className="border border-slate-200 px-2 py-2 text-right">Số tiền ({config.unit})</th>
                    <th className="border border-slate-200 px-2 py-2 text-left">Nhóm</th>
                    {config.natures.length > 0 && <th className="border border-slate-200 px-2 py-2 text-left">Tính chất</th>}
                  </tr>
                </thead>
                <tbody>
                  {config.transactions.map((t) => {
                    const row = val.rows[t.id] ?? { group: "", nature: "" };
                    return (
                      <tr key={t.id}>
                        <td className="border border-slate-200 px-2 py-1.5 text-center text-xs">{t.day}</td>
                        <td className="border border-slate-200 px-2 py-1.5 font-medium">{t.label}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-center text-xs">
                          <span className={t.type === "income" ? "font-semibold text-emerald-700" : "text-slate-600"}>
                            {t.type === "income" ? "Thu" : "Chi"}
                          </span>
                        </td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-mono">{formatAmount(t.amount)}</td>
                        <td className="border border-slate-200 px-2 py-1.5">
                          <Select
                            disabled={locked}
                            aria-label={`Nhóm cho ${t.label}`}
                            value={row.group}
                            onChange={(e) => setRow(t.id, "group", e.target.value)}
                            className="text-xs"
                          >
                            <option value="">-- Chọn nhóm --</option>
                            {config.groups.map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </Select>
                        </td>
                        {config.natures.length > 0 && (
                          <td className="border border-slate-200 px-2 py-1.5">
                            <Select
                              disabled={locked}
                              aria-label={`Tính chất cho ${t.label}`}
                              value={row.nature}
                              onChange={(e) => setRow(t.id, "nature", e.target.value)}
                              className="text-xs"
                            >
                              <option value="">-- Chọn --</option>
                              {config.natures.map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </Select>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        {Object.keys(groupTotals).length > 0 && (
          <Card>
            <CardBody>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Tổng hợp tự động theo nhóm đã gán ({config.unit})</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(groupTotals).map(([g, amt]) => (
                  <span key={g} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs">
                    <strong>{g}:</strong> {formatAmount(amt)}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">2. Tính tổng thu, tổng chi và phần chênh lệch ({config.unit})</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="led-inc">Tổng thu ({config.unit})</Label>
                <Input
                  id="led-inc"
                  disabled={locked}
                  inputMode="numeric"
                  value={val.totals.income ?? ""}
                  onChange={(e) => setTotal("income", e.target.value)}
                  placeholder="VD: 5000"
                />
              </div>
              <div>
                <Label htmlFor="led-exp">Tổng chi ({config.unit})</Label>
                <Input
                  id="led-exp"
                  disabled={locked}
                  inputMode="numeric"
                  value={val.totals.expense ?? ""}
                  onChange={(e) => setTotal("expense", e.target.value)}
                  placeholder="VD: 3380"
                />
              </div>
              <div>
                <Label htmlFor="led-diff">Chênh lệch thu − chi ({config.unit})</Label>
                <Input
                  id="led-diff"
                  disabled={locked}
                  inputMode="numeric"
                  value={val.totals.diff ?? ""}
                  onChange={(e) => setTotal("diff", e.target.value)}
                  placeholder="VD: 1620"
                />
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setCheck(checkLedgerTotals(config.transactions, val.totals))}>
              <Calculator className="h-4 w-4" aria-hidden /> Kiểm tra phép tính
            </Button>
            {check && (
              <div aria-live="polite">
                {check.allCorrect ? (
                  <Alert tone="success">
                    Chính xác! Tổng thu {formatAmount(check.expected.income)}, tổng chi {formatAmount(check.expected.expense)}, chênh lệch{" "}
                    {formatAmount(check.expected.diff)} {config.unit}. (Đây là kết quả dữ liệu hư cấu, không phải mục tiêu tiết kiệm.)
                  </Alert>
                ) : (
                  <Alert tone="warn">
                    <p className="font-semibold">Một số phép tính chưa khớp, hãy kiểm tra lại:</p>
                    <ul className="mt-1 list-disc pl-5">
                      {!check.income && <li>Tổng thu chưa khớp: cộng lại các dòng loại “Thu” (ngày 01 và ngày 02).</li>}
                      {!check.expense && <li>Tổng chi chưa khớp: kiểm tra xem có sót hoặc gộp nhầm giao dịch loại “Chi” nào không.</li>}
                      {!check.diff && <li>Chênh lệch chưa khớp: lấy Tổng thu trừ Tổng chi.</li>}
                    </ul>
                  </Alert>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        {config.observationPrompts.length > 0 && (
          <Card>
            <CardBody className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">3. Viết nhận xét dựa trên dữ liệu</h2>
                <p className="text-xs text-slate-500">Phân biệt quan sát có dẫn chứng dòng dữ liệu với suy đoán; không khái quát quá mức từ một giao dịch đơn lẻ.</p>
              </div>
              {config.observationPrompts.map((p, idx) => (
                <div key={idx}>
                  <Label htmlFor={`obs-${idx}`}>
                    Nhận xét {idx + 1}: {p}
                  </Label>
                  <Textarea
                    id={`obs-${idx}`}
                    disabled={locked}
                    maxLength={1000}
                    value={val.observations[idx] ?? ""}
                    onChange={(e) => {
                      const next = [...val.observations];
                      next[idx] = e.target.value;
                      update({ ...val, observations: next });
                    }}
                  />
                </div>
              ))}
            </CardBody>
          </Card>
        )}
      </div>
    </ActivityShell>
  );
}
