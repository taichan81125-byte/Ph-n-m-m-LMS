"use client";

import { useEffect, useState, useTransition } from "react";
import { CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import type { MatchingConfig } from "@/lib/activity-schemas";
import { completeReviewActivityAction } from "@/app/actions/learn";
import { Alert, Badge, Button, Card, CardBody } from "@/components/ui";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MatchingGame({ activityId, config, initiallyDone }: { activityId: string; config: MatchingConfig; initiallyDone: boolean }) {
  const [rightList, setRightList] = useState(() => shuffle(config.pairs));
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(initiallyDone);
  const [pending, start] = useTransition();

  const finished = matched.size === config.pairs.length;

  useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [finished]);

  function pickRight(rightId: string) {
    if (!selectedLeft || matched.has(rightId)) return;
    if (selectedLeft === rightId) {
      const next = new Set(matched);
      next.add(rightId);
      setMatched(next);
      setSelectedLeft(null);
      setWrongPair(null);
      if (next.size === config.pairs.length && !done) {
        setDone(true);
        start(() => void completeReviewActivityAction(activityId, { seconds, mistakes }));
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongPair({ left: selectedLeft, right: rightId });
      setTimeout(() => setWrongPair(null), 700);
    }
  }

  function reset() {
    setRightList(shuffle(config.pairs));
    setSelectedLeft(null);
    setMatched(new Set());
    setWrongPair(null);
    setMistakes(0);
    setSeconds(0);
  }

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="violet">
              Đã ghép {matched.size}/{config.pairs.length}
            </Badge>
            <Badge tone="slate">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {seconds}s
            </Badge>
            <Badge tone="slate">Thử sai: {mistakes}</Badge>
            {done && <Badge tone="emerald">Hoàn thành ✓</Badge>}
          </div>
          <Button variant="outline" size="sm" onClick={reset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Chơi lại
          </Button>
        </div>

        <p className="text-xs text-slate-600">
          Cách chơi: Nhấp (hoặc dùng Tab + Enter) chọn một mục ở cột trái, sau đó chọn mô tả tương ứng ở cột phải.
        </p>

        {finished && (
          <Alert tone="success">
            Tuyệt vời! Bạn đã ghép đúng tất cả {config.pairs.length} cặp trong {seconds} giây ({mistakes} lần thử sai).
            {pending && " Đang lưu tiến độ..."}
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Khái niệm / Tình huống</p>
            {config.pairs.map((p) => {
              const isMatched = matched.has(p.id);
              const isSel = selectedLeft === p.id;
              const isWrong = wrongPair?.left === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => setSelectedLeft(p.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm transition ${
                    isMatched
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : isWrong
                        ? "border-rose-400 bg-rose-50 text-rose-900"
                        : isSel
                          ? "border-brand-700 bg-brand-50 font-semibold text-brand-950 ring-2 ring-brand-300"
                          : "border-slate-200 bg-white hover:border-brand-400"
                  }`}
                >
                  <span>{p.left}</span>
                  {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />}
                  {isWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden />}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Mô tả / Ví dụ tương ứng</p>
            {rightList.map((p) => {
              const isMatched = matched.has(p.id);
              const isWrong = wrongPair?.right === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={isMatched || !selectedLeft}
                  onClick={() => pickRight(p.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm transition ${
                    isMatched
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : isWrong
                        ? "border-rose-400 bg-rose-50 text-rose-900"
                        : selectedLeft
                          ? "border-slate-300 bg-white hover:border-brand-500 hover:bg-brand-50/40"
                          : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <span>{p.right}</span>
                  {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />}
                  {isWrong && <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden />}
                </button>
              );
            })}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
