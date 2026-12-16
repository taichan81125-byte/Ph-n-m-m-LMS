"use client";

import { useEffect, useState, useTransition } from "react";
import { Cloud, Eye, EyeOff, Send } from "lucide-react";
import type { WordcloudConfig } from "@/lib/activity-schemas";
import { addWordEntriesAction, toggleHideContentAction } from "@/app/actions/learn";
import { Alert, Button, Card, CardBody, Input } from "@/components/ui";

export type WordItem = { text: string; count: number };
export type ModWordEntry = { id: string; text: string; isHidden: boolean };

const PALETTE = ["text-brand-800", "text-teal-700", "text-sky-700", "text-violet-700", "text-amber-700", "text-emerald-700"];

export function WordCloudActivity({
  activityId,
  config,
  initialWords,
  initialMineCount,
  initialEntries,
  canModerate,
}: {
  activityId: string;
  config: WordcloudConfig;
  initialWords: WordItem[];
  initialMineCount: number;
  initialEntries: ModWordEntry[];
  canModerate: boolean;
}) {
  const [words, setWords] = useState<WordItem[]>(initialWords);
  const [mineCount, setMineCount] = useState(initialMineCount);
  const [entries, setEntries] = useState<ModWordEntry[]>(initialEntries);
  const [inputs, setInputs] = useState<string[]>(() => Array.from({ length: config.maxEntries }, () => ""));
  const [msg, setMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, start] = useTransition();

  async function refresh() {
    try {
      const res = await fetch(`/api/activities/${activityId}/wordcloud`, { cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as { words: WordItem[]; mineCount: number; entries: ModWordEntry[] };
        setWords(d.words);
        setMineCount(d.mineCount);
        setEntries(d.entries);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    const t = setInterval(refresh, 15_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityId]);

  const remaining = Math.max(0, config.maxEntries - mineCount);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const list = inputs.filter((s) => s.trim().length > 0);
    start(async () => {
      const res = await addWordEntriesAction(activityId, list);
      if (!res.ok) setMsg({ type: "error", text: res.error });
      else {
        setInputs(Array.from({ length: config.maxEntries }, () => ""));
        setMsg({ type: "success", text: res.message ?? "Đã gửi." });
        await refresh();
      }
    });
  }

  const maxCount = Math.max(1, ...words.map((w) => w.count));

  return (
    <div className="space-y-5">
      <Card>
        <CardBody className="space-y-4">
          <p className="text-base font-semibold text-slate-900">{config.prompt}</p>
          {remaining > 0 ? (
            <form onSubmit={submit} className="space-y-3">
              <p className="text-xs text-slate-500">
                Bạn có thể gửi tối đa {remaining} từ/cụm từ nữa (mỗi cụm tối đa 40 ký tự, hiển thị ẩn danh).
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {Array.from({ length: remaining }).map((_, i) => (
                  <Input
                    key={i}
                    maxLength={40}
                    value={inputs[i] ?? ""}
                    onChange={(e) => {
                      const next = [...inputs];
                      next[i] = e.target.value;
                      setInputs(next);
                    }}
                    placeholder={`Từ khóa ${i + 1}...`}
                  />
                ))}
              </div>
              <Button type="submit" size="sm" disabled={pending}>
                <Send className="h-4 w-4" aria-hidden /> Gửi từ khóa
              </Button>
            </form>
          ) : (
            <Alert tone="success">Bạn đã gửi đủ {config.maxEntries} từ khóa cho hoạt động này.</Alert>
          )}
          {msg && <Alert tone={msg.type}>{msg.text}</Alert>}
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <Cloud className="h-5 w-5 text-brand-700" aria-hidden /> Đám mây từ khóa của lớp ({words.length} từ khác nhau)
          </h2>
          {words.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">Chưa có từ khóa nào. Hãy là người đầu tiên chia sẻ!</p>
          ) : (
            <div className="flex min-h-[180px] flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl bg-slate-50 p-6">
              {words.map((w, i) => {
                const ratio = w.count / maxCount;
                const sizePx = Math.round(16 + ratio * 28);
                return (
                  <span
                    key={w.text}
                    className={`font-bold leading-tight ${PALETTE[i % PALETTE.length]}`}
                    style={{ fontSize: `${sizePx}px` }}
                    title={`${w.count} lượt`}
                  >
                    {w.text}
                    <sup className="ml-0.5 text-[11px] font-normal text-slate-400">{w.count}</sup>
                  </span>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {canModerate && entries.length > 0 && (
        <Card>
          <CardBody>
            <h3 className="mb-2 text-sm font-semibold text-slate-800">Điều phối từ khóa (Giảng viên)</h3>
            <div className="flex flex-wrap gap-2">
              {entries.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => start(async () => { await toggleHideContentAction("word", e.id, !e.isHidden); await refresh(); })}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${
                    e.isHidden ? "border-amber-300 bg-amber-50 text-amber-800 line-through" : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {e.text}
                  {e.isHidden ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </button>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
