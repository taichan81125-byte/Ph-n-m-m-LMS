import { describe, expect, it } from "vitest";
import {
  budgetAfterEvent,
  budgetBalance,
  budgetBaseline,
  checkLedgerTotals,
  countWords,
  formatAmount,
  ledgerTotals,
  normalizeWord,
  parseAmount,
  scoreQuiz,
} from "@/lib/calc";
import { COURSE_MODULES } from "../prisma/seed-data/course-modules";
import type { BudgetConfig, LedgerConfig } from "@/lib/activity-schemas";

describe("Module 3: Tính toán sổ theo dõi thu–chi", () => {
  const m3Ledger = COURSE_MODULES[2].activities[0].config as LedgerConfig;

  it("tính đúng tổng thu 5.000, tổng chi 3.380, chênh lệch 1.620 (nghìn đồng) từ 18 giao dịch mẫu", () => {
    expect(m3Ledger.transactions).toHaveLength(18);
    const t = ledgerTotals(m3Ledger.transactions);
    expect(t).toEqual({ income: 5000, expense: 3380, diff: 1620 });
  });

  it("checkLedgerTotals nhận diện đúng ô sai", () => {
    const ok = checkLedgerTotals(m3Ledger.transactions, { income: 5000, expense: 3380, diff: 1620 });
    expect(ok.allCorrect).toBe(true);

    const wrong = checkLedgerTotals(m3Ledger.transactions, { income: 5000, expense: 3300, diff: 1700 });
    expect(wrong.allCorrect).toBe(false);
    expect(wrong.income).toBe(true);
    expect(wrong.expense).toBe(false);
    expect(wrong.diff).toBe(false);
  });
});

describe("Module 4: Tính toán ngân sách hai bước của An", () => {
  const m4Budget = COURSE_MODULES[3].activities[0].config as BudgetConfig;

  it("tính đúng ngân sách ban đầu: nguồn 6.300, khoản đã nêu 5.530, chưa phân bổ 770", () => {
    const base = budgetBaseline(m4Budget.sources, m4Budget.items);
    expect(base).toEqual({ totalSources: 6300, totalItems: 5530, unallocated: 770 });
  });

  it("tính đúng sau sự kiện: nguồn 6.000, tổng khoản + sửa xe 6.030, vượt 30", () => {
    const after = budgetAfterEvent(m4Budget.sources, m4Budget.items, m4Budget.event);
    expect(after.totalSources).toBe(6000);
    expect(after.totalItems).toBe(6030);
    expect(after.gap).toBe(30);
  });

  it("kiểm tra cân đối ngân sách sau điều chỉnh", () => {
    expect(budgetBalance(6000, [2300, 1600, 400, 350, 180, 250, 400, 500]).balanced).toBe(true);
    expect(budgetBalance(6000, [2300, 1600, 400, 350, 180, 250, 450, 500]).balanced).toBe(false);
  });
});

describe("Quiz & tiện ích định dạng", () => {
  it("chấm điểm Quiz chính xác với câu một đáp án và nhiều đáp án", () => {
    const res = scoreQuiz(
      [
        { id: "1", type: "single", prompt: "Q1", options: ["A", "B"], correct: [0] },
        { id: "2", type: "multiple", prompt: "Q2", options: ["A", "B", "C"], correct: [0, 2] },
      ],
      [
        { questionId: "1", selected: [0], timeMs: 0 },
        { questionId: "2", selected: [2, 0], timeMs: 15000 },
      ],
      { timeLimitSec: 30, speedBonus: true },
    );
    expect(res.correctCount).toBe(2);
    expect(res.score).toBe(1500 + 1250);
    expect(res.maxScore).toBe(3000);
  });

  it("định dạng và phân tích số tiền, đếm từ, chuẩn hóa từ khóa", () => {
    expect(formatAmount(5000)).toBe("5.000");
    expect(formatAmount(-30)).toBe("-30");
    expect(parseAmount("5.000")).toBe(5000);
    expect(Number.isNaN(parseAmount("-100"))).toBe(true);
    expect(countWords("Một hai ba bốn")).toBe(4);
    expect(normalizeWord("  Lập   Kế Hoạch  ")).toBe("lập kế hoạch");
  });
});
