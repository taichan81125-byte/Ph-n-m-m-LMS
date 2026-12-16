"use client";

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import type { SubmissionStatus } from "@prisma/client";
import type { ReflectionConfig, ReflectionResponse } from "@/lib/activity-schemas";
import { countWords } from "@/lib/calc";
import { Alert, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function ReflectionActivity({
  activityId,
  config,
  initialResponse,
  initialStatus,
  submissionId,
  canWithdraw,
  readOnly,
  latestFeedbackComment,
  module1Goal,
  portfolioStatus,
}: {
  activityId: string;
  config: ReflectionConfig;
  initialResponse: ReflectionResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
  module1Goal?: string | null;
  portfolioStatus?: Array<{ label: string; done: boolean }>;
}) {
  const [val, setVal] = useState<ReflectionResponse>(initialResponse ?? { values: {} });
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  const setField = (id: string, v: ReflectionResponse["values"][string]) => {
    setVal({ values: { ...val.values, [id]: v } });
    setDirty(true);
  };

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
      <div className="space-y-4">
        {config.sections.map((s) => {
          if (s.type === "portfolio") {
            const list = portfolioStatus ?? (s.portfolioItems ?? []).map((x) => ({ label: x.label, done: false }));
            return (
              <Card key={s.id} className="border-brand-200 bg-brand-50/30">
                <CardBody className="space-y-2">
                  <h2 className="text-base font-semibold text-slate-900">{s.title}</h2>
                  {s.prompt && <p className="text-xs text-slate-600">{s.prompt}</p>}
                  <ul className="space-y-1.5 text-sm">
                    {list.map((item) => (
                      <li key={item.label} className="flex items-center gap-2">
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                        )}
                        <span className={item.done ? "text-slate-800" : "text-slate-500"}>
                          {item.label} — <strong>{item.done ? "Đã có trong hồ sơ" : "Chưa nộp"}</strong>
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            );
          }

          if (s.type === "goalReview") {
            const cur = (val.values[s.id] as { status?: string; evidence?: string } | undefined) ?? { status: "", evidence: "" };
            const opts = s.options ?? ["Đã đạt", "Đạt một phần", "Cần tiếp tục rèn luyện"];
            return (
              <Card key={s.id}>
                <CardBody className="space-y-3">
                  <h2 className="text-base font-semibold text-slate-900">{s.title}</h2>
                  {module1Goal ? (
                    <div className="rounded-lg border border-brand-200 bg-brand-50/50 p-3 text-sm">
                      <p className="text-xs font-semibold text-brand-900">Mục tiêu bạn đã đặt ở Module 1:</p>
                      <p className="mt-1 text-slate-800">{module1Goal}</p>
                    </div>
                  ) : (
                    <Alert tone="info">Bạn chưa lưu mục tiêu ở Module 1, bạn vẫn có thể tự đánh giá tiến bộ của mình bên dưới.</Alert>
                  )}
                  <div>
                    <Label htmlFor={`gr-st-${s.id}`}>Mức độ đạt mục tiêu</Label>
                    <Select
                      id={`gr-st-${s.id}`}
                      disabled={locked}
                      value={cur.status ?? ""}
                      onChange={(e) => setField(s.id, { status: e.target.value, evidence: cur.evidence ?? "" })}
                    >
                      <option value="">-- Chọn mức độ --</option>
                      {opts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor={`gr-ev-${s.id}`}>{s.prompt || "Bằng chứng từ sản phẩm trong khóa học"}</Label>
                    <Textarea
                      id={`gr-ev-${s.id}`}
                      disabled={locked}
                      maxLength={2000}
                      value={cur.evidence ?? ""}
                      onChange={(e) => setField(s.id, { status: cur.status ?? "", evidence: e.target.value })}
                    />
                  </div>
                </CardBody>
              </Card>
            );
          }

          if (s.type === "checklist") {
            const checked = Array.isArray(val.values[s.id]) ? (val.values[s.id] as string[]) : [];
            return (
              <Card key={s.id}>
                <CardBody className="space-y-2">
                  <h2 className="text-base font-semibold text-slate-900">{s.title}</h2>
                  {s.prompt && <p className="text-xs text-slate-600">{s.prompt}</p>}
                  <div className="space-y-2">
                    {(s.options ?? []).map((opt) => {
                      const has = checked.includes(opt);
                      return (
                        <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                          <input
                            type="checkbox"
                            disabled={locked}
                            checked={has}
                            onChange={(e) => {
                              const next = e.target.checked ? [...checked, opt] : checked.filter((x) => x !== opt);
                              setField(s.id, next);
                            }}
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </div>
                </CardBody>
              </Card>
            );
          }

          if (s.type === "select") {
            const cur = typeof val.values[s.id] === "string" ? (val.values[s.id] as string) : "";
            return (
              <Card key={s.id}>
                <CardBody>
                  <Label htmlFor={`sel-${s.id}`}>{s.title}</Label>
                  {s.prompt && <p className="mb-2 text-xs text-slate-500">{s.prompt}</p>}
                  <Select id={`sel-${s.id}`} disabled={locked} value={cur} onChange={(e) => setField(s.id, e.target.value)}>
                    <option value="">-- Chọn --</option>
                    {(s.options ?? []).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </Select>
                </CardBody>
              </Card>
            );
          }

          const cur = typeof val.values[s.id] === "string" ? (val.values[s.id] as string) : "";
          const words = countWords(cur);
          const warnRange =
            s.type === "textarea" &&
            s.minWords &&
            s.maxWords &&
            words > 0 &&
            (words < s.minWords || words > s.maxWords);

          return (
            <Card key={s.id}>
              <CardBody>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <Label htmlFor={`ref-${s.id}`} className="mb-0">
                    {s.title}
                  </Label>
                  {s.minWords && s.maxWords && (
                    <span className={`text-xs font-medium ${warnRange ? "text-amber-700" : "text-slate-500"}`}>
                      {words} từ (gợi ý {s.minWords}–{s.maxWords} từ)
                    </span>
                  )}
                </div>
                {s.prompt && <p className="mb-2 text-xs text-slate-500">{s.prompt}</p>}
                {s.type === "text" ? (
                  <Input
                    id={`ref-${s.id}`}
                    disabled={locked}
                    maxLength={500}
                    value={cur}
                    onChange={(e) => setField(s.id, e.target.value)}
                  />
                ) : (
                  <Textarea
                    id={`ref-${s.id}`}
                    disabled={locked}
                    maxLength={5000}
                    value={cur}
                    onChange={(e) => setField(s.id, e.target.value)}
                  />
                )}
              </CardBody>
            </Card>
          );
        })}

        {status === "SUBMITTED" && (
          <Alert tone="success">
            Chúc mừng bạn đã hoàn thành hồ sơ! Nếu cần hỗ trợ học tập hoặc đời sống sinh viên, hãy liên hệ cố vấn học tập hoặc Phòng Công tác Sinh viên của trường.
          </Alert>
        )}
      </div>
    </ActivityShell>
  );
}
