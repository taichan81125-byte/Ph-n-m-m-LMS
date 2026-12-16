"use client";

import { useState } from "react";
import type { SubmissionStatus } from "@prisma/client";
import type { SurveyConfig, SurveyResponse } from "@/lib/activity-schemas";
import { Alert, Card, CardBody, Label, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function SurveyActivity({
  activityId,
  config,
  initialResponse,
  initialStatus,
  submissionId,
  canWithdraw,
  readOnly,
  latestFeedbackComment,
  baselineRatings,
}: {
  activityId: string;
  config: SurveyConfig;
  initialResponse: SurveyResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
  baselineRatings?: Record<string, number> | null;
}) {
  const [val, setVal] = useState<SurveyResponse>(
    initialResponse ?? { privacyConfirmed: false, ratings: {}, answers: {}, goal: "" },
  );
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

  const scaleNums: number[] = [];
  for (let n = config.scale.min; n <= config.scale.max; n++) scaleNums.push(n);

  const update = (next: SurveyResponse) => {
    setVal(next);
    setDirty(true);
  };

  const goalText = val.goal ?? "";
  const weakGoal =
    config.goal?.enabled &&
    goalText.trim().length > 0 &&
    (goalText.trim().length < 30 || /muốn biết thêm/i.test(goalText));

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
        {config.privacyConfirm && (
          <Card>
            <CardBody>
              <label className="flex items-start gap-3 text-sm text-slate-800">
                <input
                  type="checkbox"
                  disabled={locked}
                  checked={val.privacyConfirmed}
                  onChange={(e) => update({ ...val, privacyConfirmed: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>{config.privacyConfirm}</span>
              </label>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Phiếu tự đánh giá mức độ tự tin</h2>
              <p className="text-xs text-slate-500">
                Thang {config.scale.min} ({config.scale.minLabel}) → {config.scale.max} ({config.scale.maxLabel}). Câu trả lời riêng tư, không hiển thị với bạn học.
              </p>
            </div>
            <div className="space-y-3">
              {config.items.map((item, idx) => (
                <fieldset key={item.id} className="rounded-xl border border-slate-200 p-3.5">
                  <legend className="text-sm font-medium text-slate-800">
                    {idx + 1}. {item.text}
                  </legend>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {scaleNums.map((n) => {
                      const active = val.ratings[item.id] === n;
                      return (
                        <button
                          key={n}
                          type="button"
                          disabled={locked}
                          onClick={() => update({ ...val, ratings: { ...val.ratings, [item.id]: n } })}
                          aria-pressed={active}
                          className={`h-10 w-12 rounded-lg border text-sm font-semibold transition ${
                            active
                              ? "border-brand-700 bg-brand-700 text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:border-brand-500"
                          }`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          </CardBody>
        </Card>

        {baselineRatings && Object.keys(baselineRatings).length > 0 && (
          <Card className="border-brand-200 bg-brand-50/30">
            <CardBody className="space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">So sánh đầu vào ↔ cuối khóa (tự phản tư)</h2>
                <p className="text-xs text-slate-600">Chỉ dùng để bạn tự quan sát sự thay đổi của chính mình, không dùng để xếp hạng.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-white">
                      <th className="border border-slate-200 px-3 py-2 text-left">Phát biểu</th>
                      <th className="border border-slate-200 px-3 py-2 text-center w-24">Đầu vào</th>
                      <th className="border border-slate-200 px-3 py-2 text-center w-24">Cuối khóa</th>
                      <th className="border border-slate-200 px-3 py-2 text-center w-28">Thay đổi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.items.map((item) => {
                      const pre = baselineRatings[item.id];
                      const post = val.ratings[item.id];
                      const diff = pre != null && post != null ? post - pre : null;
                      return (
                        <tr key={item.id} className="bg-white">
                          <td className="border border-slate-200 px-3 py-2">{item.text}</td>
                          <td className="border border-slate-200 px-3 py-2 text-center">{pre ?? "—"}</td>
                          <td className="border border-slate-200 px-3 py-2 text-center font-semibold">{post ?? "—"}</td>
                          <td className="border border-slate-200 px-3 py-2 text-center text-xs font-medium">
                            {diff == null ? "—" : diff > 0 ? `+${diff} (tăng)` : diff < 0 ? `${diff} (giảm)` : "0 (giữ nguyên)"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        )}

        {config.openQuestions.length > 0 && (
          <Card>
            <CardBody className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Phản hồi ngắn</h2>
                <p className="text-xs text-slate-500">Không cần nêu số tiền hoặc hoàn cảnh riêng tư.</p>
              </div>
              {config.openQuestions.map((q) => (
                <div key={q.id}>
                  <Label htmlFor={`oq-${q.id}`}>{q.text}</Label>
                  <Textarea
                    id={`oq-${q.id}`}
                    disabled={locked}
                    maxLength={1000}
                    value={val.answers[q.id] ?? ""}
                    onChange={(e) => update({ ...val, answers: { ...val.answers, [q.id]: e.target.value } })}
                  />
                </div>
              ))}
            </CardBody>
          </Card>
        )}

        {config.goal?.enabled && (
          <Card>
            <CardBody className="space-y-2">
              <Label htmlFor="survey-goal">{config.goal.prompt}</Label>
              {config.goal.example && <p className="text-xs text-slate-500">Ví dụ: {config.goal.example}</p>}
              <Textarea
                id="survey-goal"
                disabled={locked}
                maxLength={1000}
                value={goalText}
                onChange={(e) => update({ ...val, goal: e.target.value })}
                placeholder="Sau khóa học, tôi có thể..."
              />
              {weakGoal && (
                <Alert tone="warn">
                  Gợi ý: Mục tiêu nên nêu rõ hành động hoặc sản phẩm có thể quan sát được (thay vì chỉ ghi “muốn biết thêm”).
                </Alert>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    </ActivityShell>
  );
}
