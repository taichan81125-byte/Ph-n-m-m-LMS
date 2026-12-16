import type { ActivityType } from "@prisma/client";

/** Cấu hình mẫu hợp lệ cho từng loại hoạt động khi giảng viên tạo mới. */
export const ACTIVITY_CONFIG_TEMPLATES: Record<ActivityType, unknown> = {
  SURVEY: {
    privacyConfirm: "Tôi đã đọc quy tắc riêng tư và hiểu rằng có thể dùng dữ liệu giả định.",
    scale: { min: 1, max: 5, minLabel: "Chưa tự tin", maxLabel: "Rất tự tin" },
    items: [
      { id: "s1", text: "Phát biểu tự đánh giá số 1." },
      { id: "s2", text: "Phát biểu tự đánh giá số 2." },
    ],
    openQuestions: [{ id: "q1", text: "Bạn mong muốn hiểu rõ điều gì sau bài học này?" }],
    goal: { enabled: true, prompt: "Viết một mục tiêu học tập cụ thể có thể kiểm tra.", example: "Sau bài học, tôi có thể..." },
  },
  CLASSIFICATION: {
    intro: "Đọc tình huống giả định và phân loại các khoản mục bên dưới.",
    unit: "nghìn đồng",
    items: [
      { id: "i1", label: "Khoản mục mẫu 1", amount: 500 },
      { id: "i2", label: "Khoản mục mẫu 2", amount: 300 },
    ],
    axes: [
      { id: "purpose", label: "Mục đích", options: ["Nhu cầu", "Mong muốn", "Phụ thuộc bối cảnh"] },
      { id: "time", label: "Tính chất thời gian", options: ["Cố định", "Biến đổi", "Phát sinh"] },
    ],
    requireReason: true,
    adjustColumn: true,
    contextExplanations: 1,
    reflectionPrompt: "Phản tư ngắn sau khi phân loại:",
  },
  LEDGER: {
    unit: "nghìn đồng",
    transactions: [
      { id: "t1", day: "01", label: "Nguồn thu mẫu", type: "income", amount: 2000 },
      { id: "t2", day: "02", label: "Khoản chi mẫu", type: "expense", amount: 500 },
    ],
    groups: ["Nguồn thu", "Ăn uống", "Đi lại", "Học tập", "Khác"],
    natures: ["Cố định", "Biến đổi", "Phát sinh", "Nguồn thu"],
    observationPrompts: ["Nhận xét 1 từ dữ liệu mẫu:"],
  },
  BUDGET: {
    unit: "nghìn đồng",
    intro: "Mô tả tình huống giả định lập ngân sách.",
    sources: [{ id: "src1", label: "Nguồn tiền chính", amount: 3000 }],
    items: [
      { id: "b1", label: "Khoản chi thiết yếu", amount: 1800, note: "Ưu tiên" },
      { id: "b2", label: "Khoản chi linh hoạt", amount: 700, note: "Có thể điều chỉnh" },
    ],
    reserveLabel: "Dự phòng hoặc mục tiêu",
    priorities: ["Cao", "Trung bình", "Thấp"],
    explanation: { prompt: "Giải thích thứ tự ưu tiên của bạn.", minWords: 50, maxWords: 150 },
    event: {
      description: "Sự kiện phát sinh: nguồn tiền giảm 300 và phát sinh thêm 400.",
      sourceChanges: [{ id: "src1", newAmount: 2700 }],
      newItems: [{ id: "ev1", label: "Chi phí phát sinh", amount: 400 }],
    },
    actions: ["Giữ", "Giảm", "Hoãn", "Thay thế"],
  },
  REFLECTION: {
    sections: [
      { id: "r1", title: "Điều học được", type: "textarea", prompt: "Tóm tắt kỹ năng hoặc kiến thức nổi bật.", minWords: 50, maxWords: 200 },
      { id: "r2", title: "Kế hoạch áp dụng", type: "text", prompt: "Một hành động nhỏ bạn sẽ thử làm trong tuần tới." },
    ],
  },
  ASSIGNMENT: {
    prompt: "Tải lên sản phẩm bài tập của bạn (file Word, PDF, Excel hoặc ảnh chụp) kèm ghi chú ngắn nếu cần.",
    requireFile: true,
    maxFiles: 3,
    allowedNote: "PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), CSV, ảnh (PNG/JPG) hoặc ZIP – tối đa 10 MB/tệp.",
  },
  SHORT_ANSWER: {
    questions: [
      { id: "sa1", text: "Câu hỏi tự luận ngắn số 1?" },
      { id: "sa2", text: "Câu hỏi tự luận ngắn số 2?" },
    ],
  },
  QUIZ: {
    timeLimitSec: 30,
    speedBonus: true,
    shuffle: true,
    passPercent: 0,
    questions: [
      {
        id: "q1",
        type: "single",
        prompt: "Câu hỏi trắc nghiệm mẫu?",
        options: ["Phương án A", "Phương án B", "Phương án C"],
        correct: [0],
        explanation: "Giải thích vì sao phương án A đúng.",
      },
    ],
  },
  FLASHCARDS: {
    cards: [
      { id: "c1", front: "Thuật ngữ 1", back: "Giải thích ngắn gọn cho thuật ngữ 1." },
      { id: "c2", front: "Thuật ngữ 2", back: "Giải thích ngắn gọn cho thuật ngữ 2." },
    ],
  },
  MATCHING: {
    pairs: [
      { id: "p1", left: "Khái niệm A", right: "Mô tả tương ứng A" },
      { id: "p2", left: "Khái niệm B", right: "Mô tả tương ứng B" },
    ],
  },
  BOARD: {
    prompt: "Chia sẻ ý tưởng của bạn lên các cột bên dưới.",
    columns: ["Điều mình tâm đắc", "Câu hỏi cần làm rõ"],
    allowAnonymous: true,
  },
  WORDCLOUD: {
    prompt: "Gửi tối đa 3 từ mô tả ấn tượng của bạn về bài học:",
    maxEntries: 3,
  },
  EMBED: {
    url: "https://docs.google.com/forms/d/e/EXAMPLE/viewform?embedded=true",
    provider: "Google Forms / Padlet / Quizizz",
    height: 560,
    note: "Hoàn thành hoạt động bên dưới rồi bấm Đánh dấu đã hoàn thành.",
  },
  DISCUSSION: {
    prompt: "Trao đổi với bạn học về chủ đề của module này.",
  },
};
