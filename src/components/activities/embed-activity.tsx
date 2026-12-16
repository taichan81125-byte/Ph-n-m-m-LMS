"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { isAllowedEmbedUrl, type EmbedConfig } from "@/lib/activity-schemas";
import { completeReviewActivityAction } from "@/app/actions/learn";
import { Alert, Button, Card, CardBody, buttonClass } from "@/components/ui";

export function EmbedActivity({ activityId, config, initiallyDone }: { activityId: string; config: EmbedConfig; initiallyDone: boolean }) {
  const [done, setDone] = useState(initiallyDone);
  const [pending, start] = useTransition();
  const safe = isAllowedEmbedUrl(config.url);

  if (!safe) {
    return <Alert tone="error">Liên kết nhúng không thuộc danh sách tên miền an toàn được cho phép.</Alert>;
  }

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            {config.provider && <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{config.provider}</p>}
            {config.note && <p className="text-sm text-slate-700">{config.note}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={config.url} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}>
              <ExternalLink className="h-4 w-4" aria-hidden /> Mở tab mới
            </a>
            <Button
              size="sm"
              variant={done ? "secondary" : "primary"}
              disabled={pending || done}
              onClick={() =>
                start(async () => {
                  const res = await completeReviewActivityAction(activityId, { opened: true });
                  if (res.ok) setDone(true);
                })
              }
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              {done ? "Đã hoàn thành" : "Đánh dấu đã hoàn thành"}
            </Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <iframe
            src={config.url}
            title={config.provider ?? "Hoạt động nhúng"}
            className="w-full"
            style={{ height: `${config.height ?? 560}px` }}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer"
          />
        </div>
      </CardBody>
    </Card>
  );
}
