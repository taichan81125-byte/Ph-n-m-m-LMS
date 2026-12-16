"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CheckCircle2, Clock, Flame, Play, RotateCcw, Trophy, XCircle } from "lucide-react";
import type { QuizConfig } from "@/lib/activity-schemas";
import { isAnswerCorrect, questionPoints, type QuizQuestion } from "@/lib/calc";
import { recordQuizAttemptAction } from "@/app/actions/learn";
import { Alert, Badge, Button, Card, CardBody } from "@/components/ui";

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function QuizGame({
  activityId,
  config,
  bestScore,
  attemptCount,
}: {
  activityId: string;
  config: QuizConfig;
  bestScore: number | null;
  attemptCount: number;
}) {
  const [phase, setPhase] = useState<"intro" | "playing" | "summary">("intro");
  const [timerOn, setTimerOn] = useState(config.timeLimitSec > 0);
  const [questions, setQuestions] = useState<QuizQuestion[]>(config.questions);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(config.timeLimitSec);
  const [streak, setStreak] = useState(0);
  const [answers, setAnswers] = useState<Array<{ questionId: string; selected: number[]; timeMs: number; correct: boolean; points: number }>>([]);
  const [serverSummary, setServerSummary] = useState<{ score: number; maxScore: number; correctCount: number; totalCount: number; passed: boolean } | null>(null);
  const [best, setBest] = useState<number | null>(bestScore);
  const [attempts, setAttempts] = useState(attemptCount);
  const [pending, start] = useTransition();

  const qStartRef = useRef<number>(Date.now());
  const quizStartRef = useRef<number>(Date.now());

  const current = questions[idx];
  const limit = timerOn ? config.timeLimitSec : 0;

  useEffect(() => {
    if (phase !== "playing" || revealed || limit <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, idx, revealed, limit]);

  useEffect(() => {
    if (phase === "playing" && !revealed && limit > 0 && timeLeft === 0) {
      submitCurrent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  function startQuiz() {
    setQuestions(config.shuffle ? shuffleArr(config.questions) : config.questions);
    setIdx(0);
    setSelected([]);
    setRevealed(false);
    setStreak(0);
    setAnswers([]);
    setServerSummary(null);
    setTimeLeft(limit);
    qStartRef.current = Date.now();
    quizStartRef.current = Date.now();
    setPhase("playing");
  }

  function toggleOption(i: number) {
    if (revealed) return;
    if (current.type === "multiple") {
      setSelected((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
    } else {
      setSelected([i]);
    }
  }

  function submitCurrent() {
    if (revealed || !current) return;
    const elapsed = Date.now() - qStartRef.current;
    const ok = isAnswerCorrect(current, selected);
    const pts = questionPoints(ok, elapsed, limit, config.speedBonus && timerOn);
    setRevealed(true);
    setStreak((s) => (ok ? s + 1 : 0));
    setAnswers((prev) => [...prev, { questionId: current.id, selected, timeMs: elapsed, correct: ok, points: pts }]);
  }

  function nextQuestion() {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      setSelected([]);
      setRevealed(false);
      setTimeLeft(limit);
      qStartRef.current = Date.now();
    } else {
      setPhase("summary");
      const totalDuration = Date.now() - quizStartRef.current;
      start(async () => {
        const res = await recordQuizAttemptAction(
          activityId,
          answers.map((a) => ({ questionId: a.questionId, selected: a.selected, timeMs: a.timeMs })),
          totalDuration,
        );
        if (res.ok && res.data) {
          setServerSummary(res.data);
          setAttempts((c) => c + 1);
          setBest((b) => (b == null ? res.data!.score : Math.max(b, res.data!.score)));
        }
      });
    }
  }

  const localScore = useMemo(() => answers.reduce((a, b) => a + b.points, 0), [answers]);
  const localCorrect = useMemo(() => answers.filter((a) => a.correct).length, [answers]);

  if (phase === "intro") {
    return (
      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="violet">{config.questions.length} câu hỏi</Badge>
            {config.timeLimitSec > 0 && <Badge tone="amber">{config.timeLimitSec} giây/câu</Badge>}
            {best != null && (
              <Badge tone="emerald">
                <Trophy className="h-3 w-3" aria-hidden /> Điểm cao nhất của bạn: {best}
              </Badge>
            )}
            {attempts > 0 && <Badge tone="slate">Đã làm {attempts} lượt</Badge>}
          </div>
          <p className="text-sm text-slate-600">
            Ôn tập kiến thức qua câu hỏi tương tác với phản hồi giải thích ngay sau từng câu. Bạn có thể làm lại nhiều lần; hệ thống chỉ lưu
            điểm cá nhân của bạn và không xếp hạng công khai.
          </p>
          {config.timeLimitSec > 0 && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={timerOn} onChange={(e) => setTimerOn(e.target.checked)} className="h-4 w-4 rounded" />
              Bật đồng hồ đếm giờ ({config.timeLimitSec}s/câu) và điểm thưởng tốc độ
            </label>
          )}
          <Button onClick={startQuiz} size="lg">
            <Play className="h-4 w-4" aria-hidden /> Bắt đầu làm Quiz
          </Button>
        </CardBody>
      </Card>
    );
  }

  if (phase === "summary") {
    const score = serverSummary?.score ?? localScore;
    const correct = serverSummary?.correctCount ?? localCorrect;
    const total = serverSummary?.totalCount ?? questions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return (
      <Card>
        <CardBody className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-teal-500 p-6 text-center text-white">
            <Trophy className="mx-auto h-10 w-10" aria-hidden />
            <h2 className="mt-2 text-2xl font-bold">Hoàn thành lượt ôn tập!</h2>
            <p className="mt-1 text-lg font-semibold">
              Đúng {correct}/{total} câu ({pct}%) · {score} điểm
            </p>
            {pending && <p className="mt-1 text-xs opacity-80">Đang lưu kết quả...</p>}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Xem lại đáp án</h3>
            {questions.map((q, i) => {
              const a = answers[i];
              return (
                <div key={q.id} className={`rounded-xl border p-3 text-sm ${a?.correct ? "border-emerald-200 bg-emerald-50/40" : "border-rose-200 bg-rose-50/40"}`}>
                  <div className="flex items-start gap-2">
                    {a?.correct ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
                    )}
                    <div>
                      <p className="font-medium text-slate-900">
                        Câu {i + 1}: {q.prompt}
                      </p>
                      <p className="mt-1 text-xs text-slate-700">
                        <strong>Đáp án đúng:</strong> {q.correct.map((c) => q.options[c]).join("; ")}
                      </p>
                      {q.explanation && <p className="mt-1 text-xs text-slate-600">{q.explanation}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={startQuiz}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Làm lại Quiz
          </Button>
        </CardBody>
      </Card>
    );
  }

  const lastAns = revealed ? answers[answers.length - 1] : null;

  return (
    <Card>
      <CardBody className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-700">
            Câu {idx + 1} / {questions.length}
          </span>
          <div className="flex items-center gap-2">
            {streak >= 2 && (
              <Badge tone="amber">
                <Flame className="h-3.5 w-3.5" aria-hidden /> Chuỗi {streak} đúng liên tiếp
              </Badge>
            )}
            <Badge tone="brand">{localScore} điểm</Badge>
            {limit > 0 && (
              <Badge tone={timeLeft <= 5 ? "rose" : "slate"}>
                <Clock className="h-3.5 w-3.5" aria-hidden /> {timeLeft}s
              </Badge>
            )}
          </div>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full bg-brand-600 transition-all" style={{ width: `${((idx + (revealed ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>

        <div>
          <p className="text-lg font-semibold text-slate-900">{current.prompt}</p>
          {current.type === "multiple" && <p className="mt-1 text-xs text-slate-500">(Chọn tất cả đáp án đúng)</p>}
        </div>

        <div className="grid gap-2.5">
          {current.options.map((opt, i) => {
            const isSel = selected.includes(i);
            const isCor = current.correct.includes(i);
            let cls = "border-slate-200 bg-white hover:border-brand-400";
            if (revealed) {
              if (isCor) cls = "border-emerald-500 bg-emerald-50 text-emerald-950";
              else if (isSel) cls = "border-rose-400 bg-rose-50 text-rose-950";
            } else if (isSel) {
              cls = "border-brand-700 bg-brand-50 text-brand-950 ring-1 ring-brand-600";
            }
            return (
              <button
                key={i}
                type="button"
                disabled={revealed}
                onClick={() => toggleOption(i)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition ${cls}`}
              >
                <span>
                  <strong className="mr-2">{String.fromCharCode(65 + i)}.</strong>
                  {opt}
                </span>
                {revealed && isCor && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden />}
                {revealed && isSel && !isCor && <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden />}
              </button>
            );
          })}
        </div>

        {revealed && lastAns && (
          <div aria-live="polite">
            <Alert tone={lastAns.correct ? "success" : "warn"}>
              <p className="font-semibold">
                {lastAns.correct ? `Chính xác! +${lastAns.points} điểm` : "Chưa chính xác."}
              </p>
              {current.explanation && <p className="mt-1">{current.explanation}</p>}
            </Alert>
          </div>
        )}

        <div className="flex justify-end">
          {!revealed ? (
            <Button disabled={selected.length === 0} onClick={submitCurrent}>
              Kiểm tra đáp án
            </Button>
          ) : (
            <Button onClick={nextQuestion}>{idx + 1 < questions.length ? "Câu tiếp theo →" : "Xem tổng kết"}</Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
