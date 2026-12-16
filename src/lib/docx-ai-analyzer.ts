import JSZip from "jszip";
import type { ActivityCategory, ActivityType } from "@prisma/client";

export type SuggestedActivity = {
  enabled: boolean;
  title: string;
  type: ActivityType;
  category: ActivityCategory;
  required: boolean;
  estimatedMinutes: number;
  instructions: string;
  dueDaysFromNow?: number;
  config: unknown;
};

export type AnalyzedLesson = {
  title: string;
  summary: string;
  durationLabel: string;
  estimatedMinutes: number;
  objectives: string[];
  readingTitle: string;
  readingContent: string;
  deliverables: string;
  completionCriteria: string[];
  supportNotes: string;
  instructorNotes: string;
  suggestedActivities: SuggestedActivity[];
  sourceEngine: "gemini" | "smart-parser";
};

function decodeXml(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/** Giải nén file .docx và trích xuất các đoạn văn bản sạch theo đúng thứ tự. */
export async function extractDocxParagraphs(buffer: Buffer): Promise<string[]> {
  const zip = await JSZip.loadAsync(buffer);
  const docEntry = zip.file("word/document.xml");
  if (!docEntry) throw new Error("Tệp .docx không hợp lệ (thiếu word/document.xml).");
  const xml = await docEntry.async("string");
  const withBreaks = xml
    .replace(/<\/w:p>/g, "\n")
    .replace(/<w:tab\/>/g, " ")
    .replace(/<\/w:tc>/g, " | ")
    .replace(/<[^>]+>/g, "");
  return decodeXml(withBreaks)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

const HEADING_PATTERNS: Array<{ key: string; re: RegExp }> = [
  { key: "objectives", re: /^mục tiêu( học tập| bài học)?$/i },
  { key: "reading", re: /^(tài liệu đọc|nội dung( chính| bài học)?|lý thuyết)/i },
  { key: "case", re: /^(tình huống|dữ liệu (tình huống|mẫu))/i },
  { key: "practice", re: /^(bài tập thực hành|nhiệm vụ học tập|hoạt động thực hành)/i },
  { key: "deliverables", re: /^sản phẩm cần nộp/i },
  { key: "criteria", re: /^tiêu chí (hoàn thành|đánh giá)/i },
  { key: "questions", re: /^câu hỏi (kiểm tra|ôn tập|thảo luận)/i },
  { key: "support", re: /^tương tác,\s*hỗ trợ/i },
  { key: "lms", re: /^cách tổ chức trên lms/i },
  { key: "instructor", re: /^ghi chú dành cho giảng viên/i },
  { key: "scope", re: /^nguyên tắc phạm vi/i },
];

function detectSection(line: string): string | null {
  for (const p of HEADING_PATTERNS) {
    if (p.re.test(line)) return p.key;
  }
  return null;
}

/** Bộ phân tích sư phạm thông minh cục bộ (chạy tức thì, không phụ thuộc API ngoài). */
export function smartParseLesson(paragraphs: string[], fileName: string): AnalyzedLesson {
  const sections: Record<string, string[]> = { header: [] };
  let cur = "header";
  let readingTitle = "Tài liệu đọc";

  for (const line of paragraphs) {
    const sec = detectSection(line);
    if (sec) {
      cur = sec;
      if (!sections[cur]) sections[cur] = [];
      if (sec === "reading" && line.length > 14) readingTitle = line;
      continue;
    }
    if (!sections[cur]) sections[cur] = [];
    sections[cur].push(line);
  }

  // Tìm tiêu đề module
  let title = fileName.replace(/\.docx$/i, "").replace(/[_-]+/g, " ").trim();
  const headerLines = sections.header ?? [];
  const modIdx = headerLines.findIndex((l) => /^module\s*\d+/i.test(l));
  if (modIdx >= 0 && headerLines[modIdx + 1]) {
    title = headerLines[modIdx + 1];
  } else if (headerLines[0] && headerLines[0].length >= 6 && headerLines[0].length <= 160) {
    title = headerLines[0];
  }

  // Thời lượng
  const durLine = headerLines.find((l) => /thời lượng/i.test(l));
  const durationLabel = durLine ? durLine.replace(/.*thời lượng[^:]*:\s*/i, "").trim() : "45–60 phút";
  const minMatch = durationLabel.match(/(\d+)/);
  const estimatedMinutes = minMatch ? Math.max(15, Math.min(240, Number(minMatch[1]))) : 60;

  const objectives = (sections.objectives ?? []).filter((l) => l.length > 8).slice(0, 6);
  const readingParas = [...(sections.reading ?? []), ...(sections.case ?? [])];
  const readingContent =
    readingParas.length > 0
      ? readingParas.join("\n\n")
      : paragraphs.slice(0, Math.min(12, paragraphs.length)).join("\n\n");

  const summary =
    objectives[0] ??
    readingParas[0]?.slice(0, 180) ??
    `Bài học được phân tích tự động từ tài liệu ${fileName}.`;

  const deliverables = (sections.deliverables ?? []).join(" ").trim() || "Hoàn thành bài tập thực hành và nộp sản phẩm minh chứng.";
  const completionCriteria = (sections.criteria ?? []).filter((l) => l.length > 5).slice(0, 6);
  const supportNotes = (sections.support ?? []).join(" ").trim();
  const instructorNotes = (sections.instructor ?? []).join(" ").trim();

  // Tự động đề xuất các hoạt động học tập & ôn tập dựa trên nội dung tài liệu
  const suggestedActivities: SuggestedActivity[] = [];

  // 1. Bài tập thực hành / nộp tệp đính kèm (có hạn nộp 7 ngày)
  const practiceDesc = (sections.practice ?? []).slice(0, 8).join("\n");
  suggestedActivities.push({
    enabled: true,
    title: `Bài tập thực hành & nộp tệp: ${title.slice(0, 80)}`,
    type: "ASSIGNMENT",
    category: "CORE",
    required: true,
    estimatedMinutes: 30,
    dueDaysFromNow: 7,
    instructions: practiceDesc || `Thực hiện nhiệm vụ theo hướng dẫn của bài học “${title}” và đính kèm tệp sản phẩm trước hạn nộp.`,
    config: {
      prompt: deliverables,
      requireFile: true,
      maxFiles: 3,
      allowedNote: "Hỗ trợ PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), CSV, ảnh (PNG/JPG), ZIP – tối đa 10 MB/tệp.",
    },
  });

  // 2. Nếu tài liệu có câu hỏi kiểm tra/tự luận → đề xuất hoạt động SHORT_ANSWER
  const qLines = (sections.questions ?? []).filter((l) => l.length > 10).slice(0, 6);
  if (qLines.length > 0) {
    suggestedActivities.push({
      enabled: true,
      title: `Câu hỏi kiểm tra bài học: ${title.slice(0, 70)}`,
      type: "SHORT_ANSWER",
      category: "CORE",
      required: false,
      estimatedMinutes: 15,
      instructions: "Trả lời ngắn gọn các câu hỏi tổng hợp kiến thức từ tài liệu bài học.",
      config: {
        questions: qLines.map((q, idx) => ({ id: `q${idx + 1}`, text: q.replace(/^\d+[.)]\s*/, "") })),
      },
    });
  }

  // 3. Tự động tạo Quiz ôn tập 3 câu từ mục tiêu & nội dung đọc
  const keySentences = readingParas
    .flatMap((p) => p.split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.length >= 35 && s.length <= 180);

  const quizQuestions = [
    {
      id: "aiq1",
      type: "single" as const,
      prompt: `Mục tiêu trọng tâm của bài học “${title.slice(0, 70)}” là gì?`,
      options: [
        objectives[0] || `Nắm vững nội dung cốt lõi và thực hành kỹ năng của bài ${title.slice(0, 50)}`,
        "Chỉ đọc lướt lý thuyết mà không cần tạo sản phẩm thực hành",
        "Áp dụng rập khuôn một đáp án duy nhất cho mọi hoàn cảnh",
        "Không cần xem lại kết quả sau khi hoàn thành",
      ],
      correct: [0],
      explanation: "Mục tiêu bài học gắn liền với khả năng vận dụng và tạo ra sản phẩm học tập cụ thể.",
    },
    {
      id: "aiq2",
      type: "truefalse" as const,
      prompt: `Đúng hay Sai: ${keySentences[0] || "Việc hoàn thành bài thực hành giúp củng cố trực tiếp mục tiêu của bài học."}`,
      options: ["Đúng", "Sai"],
      correct: [0],
      explanation: "Nội dung này được nêu trực tiếp trong tài liệu đọc của bài học.",
    },
    {
      id: "aiq3",
      type: "single" as const,
      prompt: "Sản phẩm cần hoàn thành trong bài học này là gì?",
      options: [
        deliverables.slice(0, 140),
        "Không cần nộp bất kỳ sản phẩm nào",
        "Chỉ cần đăng nhập hệ thống",
        "Sao chép nguyên văn tài liệu đọc",
      ],
      correct: [0],
      explanation: `Theo yêu cầu bài học: ${deliverables.slice(0, 180)}`,
    },
  ];

  suggestedActivities.push({
    enabled: true,
    title: `Quiz ôn tập nhanh: ${title.slice(0, 70)}`,
    type: "QUIZ",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Trắc nghiệm ôn tập tương tác do AI đề xuất từ nội dung bài giảng Word (giảng viên có thể chỉnh sửa thêm câu hỏi).",
    config: {
      timeLimitSec: 30,
      speedBonus: true,
      shuffle: true,
      passPercent: 0,
      questions: quizQuestions,
    },
  });

  // 4. Tự động tạo Thẻ ghi nhớ (Flashcards) từ các mục tiêu / ý chính
  const cards = (objectives.length >= 2 ? objectives : keySentences.slice(0, 4)).map((text, idx) => ({
    id: `c${idx + 1}`,
    front: `Ý trọng tâm #${idx + 1} (${title.slice(0, 35)})`,
    back: text,
  }));
  if (cards.length > 0) {
    suggestedActivities.push({
      enabled: true,
      title: `Thẻ ghi nhớ trọng tâm: ${title.slice(0, 65)}`,
      type: "FLASHCARDS",
      category: "REVIEW",
      required: false,
      estimatedMinutes: 5,
      instructions: "Lật thẻ để ôn nhanh các mục tiêu và ý cốt lõi của bài học.",
      config: { cards },
    });
  }

  return {
    title,
    summary,
    durationLabel,
    estimatedMinutes,
    objectives: objectives.length > 0 ? objectives : [`Hiểu và vận dụng được kiến thức cốt lõi của bài “${title}”.`],
    readingTitle,
    readingContent,
    deliverables,
    completionCriteria,
    supportNotes,
    instructorNotes,
    suggestedActivities,
    sourceEngine: "smart-parser",
  };
}
