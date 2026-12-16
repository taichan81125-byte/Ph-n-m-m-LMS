/** Quy tắc tính toán dùng chung client/server. Đơn vị: nghìn đồng, số nguyên. */

export const MAX_AMOUNT = 1_000_000;

export function formatAmount(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  const sign = n < 0 ? "-" : "";
  return sign + Math.abs(Math.trunc(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Chuyển chuỗi nhập (cho phép dấu chấm/khoảng trắng phân tách nghìn) thành số nguyên không âm. */
export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/[.\s,]/g, "");
  if (cleaned === "") return null;
  if (!/^\d+$/.test(cleaned)) return NaN;
  const n = Number(cleaned);
  return n;
}

export function sum(values: Array<number | null | undefined>): number {
  return values.reduce<number>((acc, v) => acc + (typeof v === "number" && Number.isFinite(v) ? v : 0), 0);
}

export function countWords(text: string | undefined | null): number {
  if (!text) return 0;
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/u).length;
}

// ---------- Module 3: sổ theo dõi ----------
export type LedgerTx = { id: string; day: string; label: string; type: "income" | "expense"; amount: number };

export function ledgerTotals(transactions: LedgerTx[]) {
  const income = sum(transactions.filter((t) => t.type === "income").map((t) => t.amount));
  const expense = sum(transactions.filter((t) => t.type === "expense").map((t) => t.amount));
  return { income, expense, diff: income - expense };
}

export function ledgerGroupTotals(transactions: LedgerTx[], assignment: Record<string, { group?: string } | undefined>) {
  const totals: Record<string, number> = {};
  for (const t of transactions) {
    const g = assignment[t.id]?.group;
    if (!g) continue;
    totals[g] = (totals[g] ?? 0) + t.amount;
  }
  return totals;
}

export type TotalsCheck = {
  income: boolean;
  expense: boolean;
  diff: boolean;
  allCorrect: boolean;
  expected: { income: number; expense: number; diff: number };
};

export function checkLedgerTotals(
  transactions: LedgerTx[],
  entered: { income?: number | null; expense?: number | null; diff?: number | null },
): TotalsCheck {
  const expected = ledgerTotals(transactions);
  const income = entered.income === expected.income;
  const expense = entered.expense === expected.expense;
  const diff = entered.diff === expected.diff;
  return { income, expense, diff, allCorrect: income && expense && diff, expected };
}

// ---------- Module 4: ngân sách ----------
export type BudgetLine = { id: string; label: string; amount: number; note?: string };
export type BudgetEvent = {
  description: string;
  sourceChanges: Array<{ id: string; newAmount: number }>;
  newItems: BudgetLine[];
};

export function budgetBaseline(sources: BudgetLine[], items: BudgetLine[]) {
  const totalSources = sum(sources.map((s) => s.amount));
  const totalItems = sum(items.map((i) => i.amount));
  return { totalSources, totalItems, unallocated: totalSources - totalItems };
}

export function budgetAfterEvent(sources: BudgetLine[], items: BudgetLine[], event: BudgetEvent) {
  const updatedSources = sources.map((s) => {
    const change = event.sourceChanges.find((c) => c.id === s.id);
    return change ? { ...s, amount: change.newAmount } : s;
  });
  const totalSources = sum(updatedSources.map((s) => s.amount));
  const totalItems = sum([...items, ...event.newItems].map((i) => i.amount));
  return { updatedSources, totalSources, totalItems, gap: totalItems - totalSources };
}

/** Tổng phân bổ do sinh viên nhập và phần còn lại. */
export function budgetBalance(totalSources: number, allocations: Array<number | null | undefined>) {
  const allocated = sum(allocations);
  const remaining = totalSources - allocated;
  return { allocated, remaining, balanced: remaining >= 0 };
}

// ---------- Quiz ----------
export type QuizQuestion = {
  id: string;
  type: "single" | "multiple" | "truefalse";
  prompt: string;
  options: string[];
  correct: number[];
  explanation?: string;
};

export function isAnswerCorrect(q: QuizQuestion, selected: number[]): boolean {
  const a = [...new Set(selected)].sort((x, y) => x - y);
  const b = [...new Set(q.correct)].sort((x, y) => x - y);
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export const QUIZ_BASE_POINTS = 1000;
export const QUIZ_SPEED_BONUS = 500;

export function questionPoints(correct: boolean, timeMs: number, timeLimitSec: number, speedBonus: boolean): number {
  if (!correct) return 0;
  if (!speedBonus || timeLimitSec <= 0) return QUIZ_BASE_POINTS;
  const limitMs = timeLimitSec * 1000;
  const t = Math.min(Math.max(timeMs, 0), limitMs);
  return QUIZ_BASE_POINTS + Math.round(QUIZ_SPEED_BONUS * (1 - t / limitMs));
}

export function scoreQuiz(
  questions: QuizQuestion[],
  answers: Array<{ questionId: string; selected: number[]; timeMs: number }>,
  opts: { timeLimitSec: number; speedBonus: boolean },
) {
  let score = 0;
  let correctCount = 0;
  const detail = questions.map((q) => {
    const a = answers.find((x) => x.questionId === q.id);
    const correct = a ? isAnswerCorrect(q, a.selected) : false;
    const points = questionPoints(correct, a?.timeMs ?? 0, opts.timeLimitSec, opts.speedBonus);
    if (correct) correctCount++;
    score += points;
    return { questionId: q.id, selected: a?.selected ?? [], correct, points, timeMs: a?.timeMs ?? 0 };
  });
  const maxScore = questions.length * (QUIZ_BASE_POINTS + (opts.speedBonus && opts.timeLimitSec > 0 ? QUIZ_SPEED_BONUS : 0));
  return { score, maxScore, correctCount, totalCount: questions.length, detail };
}

export function normalizeWord(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLocaleLowerCase("vi-VN").slice(0, 40);
}
