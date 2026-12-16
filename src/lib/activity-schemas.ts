import { z } from "zod";
import type { ActivityType } from "@prisma/client";
import { MAX_AMOUNT } from "@/lib/calc";

/* ======================= CẤU HÌNH HOẠT ĐỘNG ======================= */

const idStr = z.string().trim().min(1).max(60);
const text = (max: number) => z.string().max(max);
const amount = z.number().int().min(0).max(MAX_AMOUNT);

export const surveyConfig = z.object({
  privacyConfirm: z.string().max(500).optional(),
  scale: z.object({ min: z.number().int(), max: z.number().int(), minLabel: text(80), maxLabel: text(80) }),
  items: z.array(z.object({ id: idStr, text: text(300) })).max(30),
  openQuestions: z.array(z.object({ id: idStr, text: text(300) })).max(10).default([]),
  goal: z.object({ enabled: z.boolean(), prompt: text(300), example: text(400).optional() }).optional(),
  compareWithActivityId: z.string().uuid().optional(),
  compareWithTitle: text(200).optional(),
});

export const classificationConfig = z.object({
  intro: text(2000).optional(),
  unit: text(30).default("nghìn đồng"),
  items: z.array(z.object({ id: idStr, label: text(150), amount: amount.optional() })).min(1).max(50),
  axes: z.array(z.object({ id: idStr, label: text(100), options: z.array(text(60)).min(2).max(8) })).min(1).max(4),
  requireReason: z.boolean().default(true),
  adjustColumn: z.boolean().default(true),
  contextExplanations: z.number().int().min(0).max(5).default(2),
  reflectionPrompt: text(500).optional(),
});

export const ledgerConfig = z.object({
  unit: text(30).default("nghìn đồng"),
  transactions: z
    .array(z.object({ id: idStr, day: text(10), label: text(150), type: z.enum(["income", "expense"]), amount }))
    .min(1)
    .max(200),
  groups: z.array(text(60)).min(1).max(20),
  natures: z.array(text(60)).max(10).default([]),
  observationPrompts: z.array(text(300)).max(10).default([]),
});

const budgetLine = z.object({ id: idStr, label: text(150), amount, note: text(200).optional() });
export const budgetConfig = z.object({
  unit: text(30).default("nghìn đồng"),
  intro: text(2000).optional(),
  sources: z.array(budgetLine).min(1).max(20),
  items: z.array(budgetLine).min(1).max(30),
  reserveLabel: text(100).default("Dự phòng hoặc mục tiêu"),
  priorities: z.array(text(40)).default(["Cao", "Trung bình", "Thấp"]),
  explanation: z.object({ prompt: text(500), minWords: z.number().int().min(0), maxWords: z.number().int().min(1) }),
  event: z.object({
    description: text(1500),
    sourceChanges: z.array(z.object({ id: idStr, newAmount: amount })).max(20),
    newItems: z.array(budgetLine).max(20),
  }),
  actions: z.array(text(40)).default(["Giữ", "Giảm", "Hoãn", "Thay thế"]),
});

export const reflectionSection = z.object({
  id: idStr,
  title: text(200),
  type: z.enum(["textarea", "text", "goalReview", "checklist", "select", "portfolio"]),
  prompt: text(1000).optional(),
  minWords: z.number().int().min(0).optional(),
  maxWords: z.number().int().min(1).optional(),
  options: z.array(text(200)).max(20).optional(),
  /** goalReview: lấy mục tiêu từ hoạt động khảo sát đầu vào */
  sourceActivityId: z.string().uuid().optional(),
  /** portfolio: danh sách hoạt động cần có trong hồ sơ */
  portfolioItems: z.array(z.object({ label: text(200), activityId: z.string().uuid().optional() })).max(20).optional(),
  required: z.boolean().optional(),
});
export const reflectionConfig = z.object({ sections: z.array(reflectionSection).min(1).max(30) });

export const shortAnswerConfig = z.object({
  questions: z.array(z.object({ id: idStr, text: text(500), maxLength: z.number().int().min(10).max(5000).optional() })).min(1).max(30),
});

export const assignmentConfig = z.object({
  prompt: text(3000).default(""),
  requireFile: z.boolean().default(true),
  maxFiles: z.number().int().min(1).max(5).default(3),
  allowedNote: text(300).default("PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), CSV, ảnh (PNG/JPG) hoặc ZIP – tối đa 10 MB/tệp."),
});

export const quizConfig = z.object({
  timeLimitSec: z.number().int().min(0).max(600).default(30),
  speedBonus: z.boolean().default(true),
  shuffle: z.boolean().default(true),
  passPercent: z.number().int().min(0).max(100).default(0),
  questions: z
    .array(
      z
        .object({
          id: idStr,
          type: z.enum(["single", "multiple", "truefalse"]),
          prompt: text(500),
          options: z.array(text(300)).min(2).max(6),
          correct: z.array(z.number().int().min(0)).min(1),
          explanation: text(800).optional(),
        })
        .refine((q) => q.correct.every((c) => c < q.options.length), { message: "Chỉ số đáp án đúng vượt quá số lựa chọn" })
        .refine((q) => q.type === "multiple" || q.correct.length === 1, { message: "Câu một đáp án chỉ có một đáp án đúng" }),
    )
    .min(1)
    .max(60),
});

export const flashcardsConfig = z.object({
  cards: z.array(z.object({ id: idStr, front: text(300), back: text(800) })).min(1).max(100),
});

export const matchingConfig = z.object({
  pairs: z.array(z.object({ id: idStr, left: text(200), right: text(300) })).min(2).max(12),
});

export const boardConfig = z.object({
  prompt: text(1000),
  columns: z.array(text(60)).min(1).max(6),
  allowAnonymous: z.boolean().default(true),
});

export const wordcloudConfig = z.object({
  prompt: text(500),
  maxEntries: z.number().int().min(1).max(5).default(3),
});

export const EMBED_ALLOWED_HOSTS = [
  "quizizz.com",
  "wayground.com",
  "padlet.com",
  "wordwall.net",
  "quizlet.com",
  "docs.google.com",
  "forms.gle",
  "mentimeter.com",
  "menti.com",
  "kahoot.it",
  "create.kahoot.it",
  "youtube.com",
  "www.youtube.com",
  "youtube-nocookie.com",
  "learningapps.org",
  "liveworksheets.com",
  "canva.com",
];

export function isAllowedEmbedUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return EMBED_ALLOWED_HOSTS.some((h) => host === h || host.endsWith("." + h));
  } catch {
    return false;
  }
}

export const embedConfig = z.object({
  url: z.string().url().max(1000).refine(isAllowedEmbedUrl, { message: "Tên miền không nằm trong danh sách cho phép (https)" }),
  provider: text(60).optional(),
  height: z.number().int().min(200).max(1200).default(560),
  note: text(500).optional(),
});

export const discussionConfig = z.object({ prompt: text(1500) });

export const configSchemas: Record<ActivityType, z.ZodTypeAny> = {
  SURVEY: surveyConfig,
  CLASSIFICATION: classificationConfig,
  LEDGER: ledgerConfig,
  BUDGET: budgetConfig,
  REFLECTION: reflectionConfig,
  ASSIGNMENT: assignmentConfig,
  SHORT_ANSWER: shortAnswerConfig,
  QUIZ: quizConfig,
  FLASHCARDS: flashcardsConfig,
  MATCHING: matchingConfig,
  BOARD: boardConfig,
  WORDCLOUD: wordcloudConfig,
  EMBED: embedConfig,
  DISCUSSION: discussionConfig,
};

export type SurveyConfig = z.infer<typeof surveyConfig>;
export type ClassificationConfig = z.infer<typeof classificationConfig>;
export type LedgerConfig = z.infer<typeof ledgerConfig>;
export type BudgetConfig = z.infer<typeof budgetConfig>;
export type ReflectionConfig = z.infer<typeof reflectionConfig>;
export type AssignmentConfig = z.infer<typeof assignmentConfig>;
export type ShortAnswerConfig = z.infer<typeof shortAnswerConfig>;
export type QuizConfig = z.infer<typeof quizConfig>;
export type FlashcardsConfig = z.infer<typeof flashcardsConfig>;
export type MatchingConfig = z.infer<typeof matchingConfig>;
export type BoardConfig = z.infer<typeof boardConfig>;
export type WordcloudConfig = z.infer<typeof wordcloudConfig>;
export type EmbedConfig = z.infer<typeof embedConfig>;
export type DiscussionConfig = z.infer<typeof discussionConfig>;

export const rubricLevelSchema = z.object({
  points: z.number().int().min(0).max(100),
  label: text(60),
  descriptor: text(400),
});

export const rubricSchema = z
  .array(
    z.object({
      id: idStr,
      title: text(150),
      description: text(600).default(""),
      maxPoints: z.number().int().min(1).max(100),
      levels: z.array(rubricLevelSchema).max(6).optional(),
    }),
  )
  .max(15);
export type Rubric = z.infer<typeof rubricSchema>;
export type RubricCriterion = Rubric[number];

/** Sinh 4 mức mặc định nếu tiêu chí chưa khai báo levels chi tiết. */
export function getCriterionLevels(c: RubricCriterion) {
  if (c.levels && c.levels.length > 0) return c.levels;
  const max = c.maxPoints;
  return [
    { points: max, label: "Xuất sắc", descriptor: `Đáp ứng đầy đủ, chính xác và sâu sắc tiêu chí “${c.title}”.` },
    { points: Math.max(1, Math.round(max * 0.75)), label: "Tốt", descriptor: `Đáp ứng hầu hết yêu cầu của tiêu chí, còn 1–2 chi tiết nhỏ có thể làm rõ hơn.` },
    { points: Math.max(1, Math.round(max * 0.5)), label: "Đạt", descriptor: `Đáp ứng mức cơ bản, cần bổ sung thêm dẫn chứng hoặc lập luận.` },
    { points: Math.max(0, Math.round(max * 0.25)), label: "Cần cải thiện", descriptor: `Chưa đáp ứng rõ tiêu chí, cần xem lại hướng dẫn và chỉnh sửa.` },
  ];
}

/* ======================= BÀI NỘP (RESPONSE) ======================= */

const optAmount = amount.nullable().optional();
const shortText = (max: number) => z.string().max(max).optional().default("");

export const surveyResponse = z.object({
  privacyConfirmed: z.boolean().default(false),
  ratings: z.record(z.number().int().min(1).max(10)).default({}),
  answers: z.record(z.string().max(1000)).default({}),
  goal: shortText(1000),
});

export const classificationResponse = z.object({
  rows: z
    .record(
      z.object({
        axes: z.record(z.string().max(60)).default({}),
        reason: shortText(300),
        adjust: shortText(300),
      }),
    )
    .default({}),
  context: z
    .array(z.object({ itemId: z.string().max(60).default(""), purpose: shortText(600), factors: shortText(600), unknowns: shortText(600) }))
    .max(5)
    .default([]),
  reflection: shortText(2000),
});

export const ledgerResponse = z.object({
  rows: z.record(z.object({ group: z.string().max(60).optional().default(""), nature: z.string().max(60).optional().default("") })).default({}),
  totals: z
    .object({
      income: optAmount,
      expense: optAmount,
      diff: z.number().int().min(-MAX_AMOUNT).max(MAX_AMOUNT).nullable().optional(),
    })
    .default({}),
  observations: z.array(z.string().max(1000)).max(10).default([]),
});

const budgetRow = z.object({
  amount: optAmount,
  priority: shortText(40),
  flex: shortText(100),
  reason: shortText(400),
});
const budgetUpdatedRow = z.object({ amount: optAmount, action: shortText(40), impact: shortText(400) });

export const budgetResponse = z.object({
  initial: z.record(budgetRow).default({}),
  reserve: z.object({ amount: optAmount, purpose: shortText(300) }).default({}),
  explanation: shortText(3000),
  eventRevealed: z.boolean().default(false),
  updated: z.record(budgetUpdatedRow).default({}),
  updatedReserve: z.object({ amount: optAmount, purpose: shortText(300) }).default({}),
  adjustmentNote: shortText(3000),
});

export const reflectionResponse = z.object({
  values: z
    .record(
      z.union([
        z.string().max(5000),
        z.array(z.string().max(200)).max(50),
        z.object({ status: z.string().max(60).default(""), evidence: z.string().max(2000).default("") }),
      ]),
    )
    .default({}),
});

export const shortAnswerResponse = z.object({ answers: z.record(z.string().max(5000)).default({}) });

export const assignmentResponse = z.object({
  note: shortText(4000),
});

export const reviewCompletionResponse = z.object({
  completed: z.boolean().default(true),
  stats: z.record(z.union([z.number(), z.string().max(200), z.boolean()])).default({}),
});

export const responseSchemas: Partial<Record<ActivityType, z.ZodTypeAny>> = {
  SURVEY: surveyResponse,
  CLASSIFICATION: classificationResponse,
  LEDGER: ledgerResponse,
  BUDGET: budgetResponse,
  REFLECTION: reflectionResponse,
  ASSIGNMENT: assignmentResponse,
  SHORT_ANSWER: shortAnswerResponse,
};

export type SurveyResponse = z.infer<typeof surveyResponse>;
export type ClassificationResponse = z.infer<typeof classificationResponse>;
export type LedgerResponse = z.infer<typeof ledgerResponse>;
export type BudgetResponse = z.infer<typeof budgetResponse>;
export type ReflectionResponse = z.infer<typeof reflectionResponse>;
export type AssignmentResponse = z.infer<typeof assignmentResponse>;
export type ShortAnswerResponse = z.infer<typeof shortAnswerResponse>;

/** Kiểm tra mức độ hoàn chỉnh trước khi nộp (lỗi chặn nộp). */
export function validateForSubmit(type: ActivityType, config: unknown, response: unknown): string[] {
  const errors: string[] = [];
  switch (type) {
    case "SURVEY": {
      const c = config as SurveyConfig;
      const r = response as SurveyResponse;
      if (c.privacyConfirm && !r.privacyConfirmed) errors.push("Bạn cần xác nhận đã đọc quy tắc riêng tư.");
      const missing = c.items.filter((i) => !r.ratings[i.id]);
      if (missing.length) errors.push(`Còn ${missing.length} phát biểu chưa chọn mức độ.`);
      if (c.goal?.enabled && (r.goal ?? "").trim().length < 10) errors.push("Hãy viết mục tiêu học tập cụ thể (ít nhất 10 ký tự).");
      break;
    }
    case "CLASSIFICATION": {
      const c = config as ClassificationConfig;
      const r = response as ClassificationResponse;
      const incomplete = c.items.filter((i) => c.axes.some((a) => !r.rows[i.id]?.axes?.[a.id]));
      if (incomplete.length) errors.push(`Còn ${incomplete.length} khoản chưa phân loại đủ các trục.`);
      if (c.requireReason) {
        const noReason = c.items.filter((i) => !(r.rows[i.id]?.reason ?? "").trim());
        if (noReason.length) errors.push(`Còn ${noReason.length} khoản chưa ghi lý do.`);
      }
      const ctx = r.context.filter((x) => x.itemId && x.purpose.trim());
      if (ctx.length < c.contextExplanations) errors.push(`Cần giải thích đủ ${c.contextExplanations} khoản phụ thuộc bối cảnh.`);
      break;
    }
    case "LEDGER": {
      const c = config as LedgerConfig;
      const r = response as LedgerResponse;
      const noGroup = c.transactions.filter((t) => !r.rows[t.id]?.group);
      if (noGroup.length) errors.push(`Còn ${noGroup.length} giao dịch chưa gán nhóm.`);
      if (r.totals.income == null || r.totals.expense == null || r.totals.diff == null) errors.push("Hãy nhập đủ tổng thu, tổng chi và chênh lệch.");
      const obs = r.observations.filter((o) => o.trim().length > 0);
      if (obs.length < c.observationPrompts.length) errors.push(`Cần viết đủ ${c.observationPrompts.length} nhận xét.`);
      break;
    }
    case "BUDGET": {
      const c = config as BudgetConfig;
      const r = response as BudgetResponse;
      const missingInitial = c.items.filter((i) => r.initial[i.id]?.amount == null);
      if (missingInitial.length) errors.push(`Bảng ban đầu còn ${missingInitial.length} khoản chưa nhập số tiền.`);
      if (!r.explanation.trim()) errors.push("Hãy viết đoạn giải thích ba ưu tiên.");
      if (!r.eventRevealed) errors.push("Hãy nhận sự kiện phát sinh (Bước 2) và cập nhật ngân sách trước khi nộp.");
      else {
        const all = [...c.items, ...c.event.newItems];
        const missingUpd = all.filter((i) => r.updated[i.id]?.amount == null);
        if (missingUpd.length) errors.push(`Bảng sau phát sinh còn ${missingUpd.length} khoản chưa nhập số tiền.`);
        if (!r.adjustmentNote.trim()) errors.push("Hãy giải thích phương án điều chỉnh.");
      }
      break;
    }
    case "REFLECTION": {
      const c = config as ReflectionConfig;
      const r = response as ReflectionResponse;
      for (const s of c.sections) {
        if (s.required === false || s.type === "portfolio") continue;
        const v = r.values[s.id];
        if (s.type === "goalReview") {
          const g = v as { status?: string; evidence?: string } | undefined;
          if (!g?.status || !g.evidence?.trim()) errors.push(`Mục “${s.title}”: chọn mức đạt và ghi bằng chứng.`);
        } else if (s.type === "checklist") {
          // checklist không bắt buộc tick hết
        } else if (typeof v !== "string" || !v.trim()) {
          errors.push(`Mục “${s.title}” chưa được điền.`);
        }
      }
      break;
    }
    case "SHORT_ANSWER": {
      const c = config as ShortAnswerConfig;
      const r = response as ShortAnswerResponse;
      const missing = c.questions.filter((q) => !(r.answers[q.id] ?? "").trim());
      if (missing.length) errors.push(`Còn ${missing.length} câu hỏi chưa trả lời.`);
      break;
    }
  }
  return errors;
}

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  SURVEY: "Khảo sát",
  CLASSIFICATION: "Bảng phân loại",
  LEDGER: "Sổ theo dõi thu–chi",
  BUDGET: "Bảng ngân sách",
  REFLECTION: "Phản tư / Kế hoạch",
  ASSIGNMENT: "Bài tập nộp tệp",
  SHORT_ANSWER: "Câu hỏi tự luận ngắn",
  QUIZ: "Quiz ôn tập",
  FLASHCARDS: "Thẻ ghi nhớ",
  MATCHING: "Trò chơi ghép cặp",
  BOARD: "Bảng cộng tác",
  WORDCLOUD: "Đám mây từ khóa",
  EMBED: "Công cụ nhúng",
  DISCUSSION: "Thảo luận",
};

export const REVIEW_TYPES: ActivityType[] = ["QUIZ", "FLASHCARDS", "MATCHING", "BOARD", "WORDCLOUD", "EMBED", "DISCUSSION"];
export const GRADABLE_TYPES: ActivityType[] = ["SURVEY", "CLASSIFICATION", "LEDGER", "BUDGET", "REFLECTION", "ASSIGNMENT", "SHORT_ANSWER"];
