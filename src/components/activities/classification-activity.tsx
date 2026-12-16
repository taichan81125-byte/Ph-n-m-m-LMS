"use client";

import { useState } from "react";
import type { SubmissionStatus } from "@prisma/client";
import type { ClassificationConfig, ClassificationResponse } from "@/lib/activity-schemas";
import { formatAmount, sum } from "@/lib/calc";
import { Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function ClassificationActivity({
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
  config: ClassificationConfig;
  initialResponse: ClassificationResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
}) {
  const defaultCtx = Array.from({ length: config.contextExplanations }, () => ({
    itemId: "",
    purpose: "",
    factors: "",
    unknowns: "",
  }));
  const [val, setVal] = useState<ClassificationResponse>(() => {
    if (initialResponse) {
      const ctx = [...(initialResponse.context ?? [])];
      while (ctx.length < config.contextExplanations) ctx.push({ itemId: "", purpose: "", factors: "", unknowns: "" });
      return { ...initialResponse, context: ctx };
    }
    return { rows: {}, context: defaultCtx, reflection: "" };
  });
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  const update = (next: ClassificationResponse) => {
    setVal(next);
    setDirty(true);
  };

  function setAxis(itemId: string, axisId: string, option: string) {
    const cur = val.rows[itemId] ?? { axes: {}, reason: "", adjust: "" };
    update({ ...val, rows: { ...val.rows, [itemId]: { ...cur, axes: { ...cur.axes, [axisId]: option } } } });
  }

  function setRowField(itemId: string, field: "reason" | "adjust", text: string) {
    const cur = val.rows[itemId] ?? { axes: {}, reason: "", adjust: "" };
    update({ ...val, rows: { ...val.rows, [itemId]: { ...cur, [field]: text } } });
  }

  function setCtx(idx: number, field: "itemId" | "purpose" | "factors" | "unknowns", text: string) {
    const next = val.context.map((c, i) => (i === idx ? { ...c, [field]: text } : c));
    update({ ...val, context: next });
  }

  const totalRef = sum(config.items.map((i) => i.amount));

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
        {config.intro && (
          <Card className="border-brand-200 bg-brand-50/40">
            <CardBody className="text-sm text-slate-700">
              <p className="whitespace-pre-wrap">{config.intro}</p>
              {totalRef > 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  Tổng số tiền dự kiến tham khảo: <strong>{formatAmount(totalRef)} {config.unit}</strong> (dữ liệu hư cấu, không phải mức chi tiêu chuẩn).
                </p>
              )}
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">1. Bảng phân loại {config.items.length} khoản chi</h2>
              <p className="text-xs text-slate-500">Không có đáp án duy nhất — đánh giá dựa trên tính hợp lý của lập luận theo bối cảnh.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-xs">
                    <th className="border border-slate-200 px-2.5 py-2 text-left">Khoản mục ({config.unit})</th>
                    {config.axes.map((a) => (
                      <th key={a.id} className="border border-slate-200 px-2.5 py-2 text-left">
                        {a.label}
                      </th>
                    ))}
                    <th className="border border-slate-200 px-2.5 py-2 text-left">Lý do ngắn</th>
                    {config.adjustColumn && <th className="border border-slate-200 px-2.5 py-2 text-left">Lựa chọn có thể điều chỉnh</th>}
                  </tr>
                </thead>
                <tbody>
                  {config.items.map((item) => {
                    const row = val.rows[item.id] ?? { axes: {}, reason: "", adjust: "" };
                    return (
                      <tr key={item.id}>
                        <td className="border border-slate-200 px-2.5 py-2 align-top">
                          <p className="font-medium text-slate-900">{item.label}</p>
                          {item.amount != null && <p className="text-xs text-slate-500">{formatAmount(item.amount)}</p>}
                        </td>
                        {config.axes.map((a) => (
                          <td key={a.id} className="border border-slate-200 px-2 py-2 align-top">
                            <Select
                              disabled={locked}
                              aria-label={`${item.label} - ${a.label}`}
                              value={row.axes[a.id] ?? ""}
                              onChange={(e) => setAxis(item.id, a.id, e.target.value)}
                              className="text-xs"
                            >
                              <option value="">-- Chọn --</option>
                              {a.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </Select>
                          </td>
                        ))}
                        <td className="border border-slate-200 px-2 py-2 align-top">
                          <Input
                            disabled={locked}
                            maxLength={300}
                            value={row.reason}
                            onChange={(e) => setRowField(item.id, "reason", e.target.value)}
                            placeholder="Nêu lý do 1 câu ngắn..."
                            className="text-xs"
                          />
                        </td>
                        {config.adjustColumn && (
                          <td className="border border-slate-200 px-2 py-2 align-top">
                            <Input
                              disabled={locked}
                              maxLength={300}
                              value={row.adjust}
                              onChange={(e) => setRowField(item.id, "adjust", e.target.value)}
                              placeholder="Phương án linh hoạt (nếu cần)..."
                              className="text-xs"
                            />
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

        {config.contextExplanations > 0 && (
          <Card>
            <CardBody className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  2. Giải thích {config.contextExplanations} khoản có thể phân loại khác nhau theo bối cảnh
                </h2>
                <p className="text-xs text-slate-500">Chọn khoản và nêu rõ mục đích, yếu tố bối cảnh và thông tin cần biết thêm.</p>
              </div>
              {val.context.map((ctx, idx) => (
                <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div>
                    <Label htmlFor={`ctx-item-${idx}`}>Khoản thứ {idx + 1}</Label>
                    <Select
                      id={`ctx-item-${idx}`}
                      disabled={locked}
                      value={ctx.itemId}
                      onChange={(e) => setCtx(idx, "itemId", e.target.value)}
                    >
                      <option value="">-- Chọn khoản mục --</option>
                      {config.items.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div>
                      <Label htmlFor={`ctx-pur-${idx}`}>Mục đích của khoản chi</Label>
                      <Textarea
                        id={`ctx-pur-${idx}`}
                        disabled={locked}
                        maxLength={600}
                        value={ctx.purpose}
                        onChange={(e) => setCtx(idx, "purpose", e.target.value)}
                        className="min-h-[72px]"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`ctx-fac-${idx}`}>Yếu tố bối cảnh làm thay đổi cách phân loại</Label>
                      <Textarea
                        id={`ctx-fac-${idx}`}
                        disabled={locked}
                        maxLength={600}
                        value={ctx.factors}
                        onChange={(e) => setCtx(idx, "factors", e.target.value)}
                        className="min-h-[72px]"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`ctx-unk-${idx}`}>Thông tin cần biết thêm</Label>
                      <Textarea
                        id={`ctx-unk-${idx}`}
                        disabled={locked}
                        maxLength={600}
                        value={ctx.unknowns}
                        onChange={(e) => setCtx(idx, "unknowns", e.target.value)}
                        className="min-h-[72px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardBody>
          </Card>
        )}

        {config.reflectionPrompt && (
          <Card>
            <CardBody>
              <Label htmlFor="cls-refl">{config.reflectionPrompt}</Label>
              <Textarea
                id="cls-refl"
                disabled={locked}
                maxLength={2000}
                value={val.reflection}
                onChange={(e) => update({ ...val, reflection: e.target.value })}
              />
            </CardBody>
          </Card>
        )}
      </div>
    </ActivityShell>
  );
}
