"use client";

import { useState } from "react";
import type { SubmissionStatus } from "@prisma/client";
import type { ShortAnswerConfig, ShortAnswerResponse } from "@/lib/activity-schemas";
import { Card, CardBody, Label, Textarea } from "@/components/ui";
import { ActivityShell } from "./activity-shell";

export function ShortAnswerActivity({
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
  config: ShortAnswerConfig;
  initialResponse: ShortAnswerResponse | null;
  initialStatus: SubmissionStatus | null;
  submissionId: string | null;
  canWithdraw: boolean;
  readOnly: boolean;
  latestFeedbackComment?: string | null;
}) {
  const [val, setVal] = useState<ShortAnswerResponse>(initialResponse ?? { answers: {} });
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(initialStatus);
  const locked = readOnly || status === "SUBMITTED" || status === "GRADED";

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
        {config.questions.map((q, idx) => (
          <Card key={q.id}>
            <CardBody>
              <Label htmlFor={`sa-${q.id}`}>
                Câu {idx + 1}. {q.text}
              </Label>
              <Textarea
                id={`sa-${q.id}`}
                disabled={locked}
                maxLength={q.maxLength ?? 2000}
                value={val.answers[q.id] ?? ""}
                onChange={(e) => {
                  setVal({ answers: { ...val.answers, [q.id]: e.target.value } });
                  setDirty(true);
                }}
              />
            </CardBody>
          </Card>
        ))}
      </div>
    </ActivityShell>
  );
}
