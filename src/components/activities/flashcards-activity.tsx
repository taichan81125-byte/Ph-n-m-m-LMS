"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCw, Shuffle } from "lucide-react";
import type { FlashcardsConfig } from "@/lib/activity-schemas";
import { completeReviewActivityAction } from "@/app/actions/learn";
import { Alert, Badge, Button, Card, CardBody } from "@/components/ui";

export function FlashcardsActivity({ activityId, config, initiallyDone }: { activityId: string; config: FlashcardsConfig; initiallyDone: boolean }) {
  const [cards, setCards] = useState(config.cards);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => new Set(config.cards[0] ? [config.cards[0].id] : []));
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [needReviewOnly, setNeedReviewOnly] = useState(false);
  const [done, setDone] = useState(initiallyDone);
  const [pending, start] = useTransition();

  const deck = needReviewOnly ? cards.filter((c) => !known.has(c.id)) : cards;
  const safeIdx = Math.min(idx, Math.max(0, deck.length - 1));
  const card = deck[safeIdx];

  function go(nextIdx: number) {
    if (deck.length === 0) return;
    const bounded = (nextIdx + deck.length) % deck.length;
    setIdx(bounded);
    setFlipped(false);
    const nextCard = deck[bounded];
    if (nextCard) {
      const nextSeen = new Set(seen);
      nextSeen.add(nextCard.id);
      setSeen(nextSeen);
      if (!done && nextSeen.size >= config.cards.length) {
        setDone(true);
        start(() => void completeReviewActivityAction(activityId, { seen: nextSeen.size }));
      }
    }
  }

  function flip() {
    setFlipped((f) => !f);
    if (!done && card && seen.size >= config.cards.length) {
      setDone(true);
      start(() => void completeReviewActivityAction(activityId, { seen: seen.size }));
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        flip();
      } else if (e.code === "ArrowRight") {
        go(safeIdx + 1);
      } else if (e.code === "ArrowLeft") {
        go(safeIdx - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function toggleKnown(isKnown: boolean) {
    if (!card) return;
    const next = new Set(known);
    if (isKnown) next.add(card.id);
    else next.delete(card.id);
    setKnown(next);
    go(safeIdx + 1);
  }

  function shuffleDeck() {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setCards(copy);
    setIdx(0);
    setFlipped(false);
  }

  return (
    <Card>
      <CardBody className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="violet">
              Đã xem {seen.size}/{config.cards.length}
            </Badge>
            <Badge tone="emerald">Đã nhớ {known.size}</Badge>
            {done && <Badge tone="brand">Đã hoàn thành ✓</Badge>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={shuffleDeck}>
              <Shuffle className="h-3.5 w-3.5" aria-hidden /> Trộn thẻ
            </Button>
            <Button
              variant={needReviewOnly ? "secondary" : "outline"}
              size="sm"
              onClick={() => {
                setNeedReviewOnly((v) => !v);
                setIdx(0);
                setFlipped(false);
              }}
            >
              {needReviewOnly ? "Xem tất cả thẻ" : "Chỉ ôn thẻ cần nhớ"}
            </Button>
          </div>
        </div>

        {deck.length === 0 ? (
          <Alert tone="success">
            Bạn đã đánh dấu “Đã nhớ” toàn bộ thẻ! Bấm “Xem tất cả thẻ” để ôn lại bất kỳ lúc nào.
          </Alert>
        ) : (
          <>
            <button
              type="button"
              onClick={flip}
              aria-label="Lật thẻ ghi nhớ"
              className="flip-card block w-full text-left"
            >
              <div className={`flip-inner relative min-h-[220px] w-full ${flipped ? "flipped" : ""}`}>
                <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-brand-200 bg-brand-50/40 p-6 text-center">
                  <span className="text-xs font-medium uppercase tracking-wider text-brand-700">
                    Thuật ngữ ({safeIdx + 1}/{deck.length})
                  </span>
                  <p className="mt-3 text-xl font-bold text-slate-900">{card.front}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs text-slate-500">
                    <RotateCw className="h-3.5 w-3.5" aria-hidden /> Nhấp hoặc bấm phím Space để lật
                  </span>
                </div>
                <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-6 text-center">
                  <span className="text-xs font-medium uppercase tracking-wider text-violet-700">Giải thích</span>
                  <p className="mt-3 max-w-xl text-base leading-7 text-slate-800">{card.back}</p>
                </div>
              </div>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => go(safeIdx - 1)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Thẻ trước
                </Button>
                <Button variant="outline" size="sm" onClick={() => go(safeIdx + 1)}>
                  Thẻ sau <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => toggleKnown(false)}>
                  Cần ôn thêm
                </Button>
                <Button size="sm" onClick={() => toggleKnown(true)}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden /> Đã nhớ
                </Button>
              </div>
            </div>
          </>
        )}
        {pending && <p className="text-xs text-slate-500">Đang lưu tiến độ...</p>}
      </CardBody>
    </Card>
  );
}
