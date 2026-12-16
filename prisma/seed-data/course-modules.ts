import type { ActivityCategory, ActivityType } from "@prisma/client";

export type SeedActivity = {
  order: number;
  title: string;
  type: ActivityType;
  category: ActivityCategory;
  required: boolean;
  estimatedMinutes?: number;
  maxScore?: number;
  instructions: string;
  config: unknown;
  rubric?: Array<{ id: string; title: string; description: string; maxPoints: number }>;
};

export type SeedModule = {
  order: number;
  title: string;
  summary: string;
  objectives: string[];
  format: string;
  durationLabel: string;
  estimatedMinutes: number;
  readingTitle: string;
  readingContent: string;
  caseContent: string;
  deliverables: string;
  completionCriteria: string[];
  supportNotes: string;
  lmsNotes: string;
  instructorNotes: string;
  scopeNote: string;
  discussionEnabled: boolean;
  activities: SeedActivity[];
};

const SCOPE_NOTE =
  "Module này phục vụ giáo dục kỹ năng quản lý chi tiêu ở mức cơ bản: nhận diện, ghi chép, phân loại, lập kế hoạch và phản tư. Hoạt động dùng dữ liệu giả định, không khuyến nghị đầu tư, lựa chọn sản phẩm tài chính, vay mượn hay áp dụng một tỷ lệ phân bổ cho cá nhân. Đánh giá tập trung vào quá trình học tập, lập luận, tính toán và chất lượng sản phẩm.";

export const SURVEY_ITEMS = [
  { id: "q1", text: "Tôi phân biệt được khoản ưu tiên với khoản có thể điều chỉnh." },
  { id: "q2", text: "Tôi biết cách ghi lại thu và chi." },
  { id: "q3", text: "Tôi có thể lập kế hoạch chi tiêu cho một giai đoạn." },
  { id: "q4", text: "Tôi biết cách xem lại kế hoạch khi có phát sinh." },
  { id: "q5", text: "Tôi biết nơi tìm hỗ trợ phù hợp khi cần." },
];

export const COURSE_MODULES: SeedModule[] = [
  /* ============================== MODULE 1 ============================== */
  {
    order: 1,
    title: "Bắt đầu khóa học: Chi tiêu của mình, lựa chọn của mình",
    summary: "Giới thiệu mục đích, lộ trình 5 module, quy tắc bảo mật và khảo sát tự đánh giá đầu vào.",
    objectives: [
      "Sau module, người học mô tả được mục đích, lộ trình và cách tham gia khóa học trực tuyến.",
      "Người học xác định được ít nhất một mục tiêu học tập cá nhân có thể quan sát hoặc đánh giá.",
      "Người học áp dụng được quy tắc bảo mật và tôn trọng khi xử lý chủ đề tài chính trong lớp học.",
    ],
    format: "Học trực tuyến; tự học kết hợp hoạt động cá nhân và tương tác trên LMS.",
    durationLabel: "45–60 phút",
    estimatedMinutes: 50,
    readingTitle: "Tài liệu đọc: Quản lý chi tiêu bắt đầu từ việc quan sát",
    readingContent: `Quản lý chi tiêu là quá trình nhìn lại nguồn tiền đi vào và đi ra, xác định điều cần ưu tiên, rồi lựa chọn cách sử dụng nguồn lực phù hợp với một giai đoạn. Học quản lý chi tiêu không có nghĩa là cắt bỏ mọi hoạt động mang lại niềm vui hoặc phải dành một tỷ lệ cố định cho tiết kiệm. Mục tiêu của khóa học là phát triển kỹ năng nhận diện, ghi chép, lập kế hoạch và xem lại quyết định dựa trên thông tin.

Mỗi sinh viên có bối cảnh khác nhau. Nơi ở, lịch học, phương tiện đi lại, nguồn hỗ trợ và trách nhiệm cá nhân đều có thể làm thay đổi các khoản cần ưu tiên. Vì vậy, khóa học sử dụng tình huống giả định và không xếp hạng người học theo số tiền họ có, mức chi hay khả năng tiết kiệm.

Một kế hoạch chi tiêu có thể bắt đầu bằng bốn câu hỏi:
- Nguồn lực nào có trong giai đoạn này?
- Khoản nào cần ưu tiên?
- Mục tiêu nào muốn dành nguồn lực?
- Sẽ xem lại kế hoạch ra sao khi hoàn cảnh thay đổi?

Các câu hỏi này sẽ lần lượt được thực hành ở những module sau.

Khóa học gồm năm module. Module 1 định hướng và giúp người học tự xác định mục tiêu. Module 2 nhận diện nhu cầu và thói quen. Module 3 thực hành theo dõi, phân loại thu–chi. Module 4 lập và điều chỉnh ngân sách trên dữ liệu giả định. Module 5 tổng kết và viết kế hoạch hành động tiếp theo.

Bài tập có thể hoàn thành bằng dữ liệu giả định. Nếu người học tự nguyện dùng dữ liệu cá nhân, chỉ ghi thông tin cần thiết cho mục tiêu học tập. Không đưa tên ngân hàng, số tài khoản, mã giao dịch, thông tin đăng nhập hoặc dữ liệu của người khác vào bài nộp.`,
    caseContent: "",
    deliverables: "Phiếu khảo sát đầu vào, một mục tiêu học tập cụ thể và xác nhận đã đọc quy tắc riêng tư.",
    completionCriteria: [
      "Hoàn thành khảo sát đầu vào.",
      "Mục tiêu nêu được hành động hoặc sản phẩm có thể quan sát, thay vì chỉ ghi “muốn biết thêm”.",
      "Không đưa thông tin tài chính nhạy cảm vào bài nộp.",
    ],
    supportNotes:
      "Giảng viên phản hồi mục tiêu chưa cụ thể bằng gợi ý xác định hành động, sản phẩm và bối cảnh. Người học có thể nhận xét mục tiêu của bạn học bằng một câu hỏi làm rõ, không yêu cầu chia sẻ dữ liệu cá nhân.",
    lmsNotes:
      "Trang module gồm: đoạn giới thiệu ngắn; trang đọc; khảo sát LMS; hướng dẫn mục tiêu học tập; diễn đàn tự nguyện; nút đánh dấu hoàn thành và liên kết sang Module 2.",
    instructorNotes:
      "Mẫu lời mở đầu: “Khóa học đánh giá kỹ năng lập kế hoạch và giải thích lựa chọn trong tình huống. Bạn có thể dùng dữ liệu giả định ở mọi bài. Không cần chia sẻ thu nhập, số dư hoặc giao dịch thật.”",
    scopeNote: SCOPE_NOTE,
    discussionEnabled: true,
    activities: [
      {
        order: 1,
        title: "Khảo sát đầu vào và mục tiêu học tập",
        type: "SURVEY",
        category: "CORE",
        required: true,
        estimatedMinutes: 20,
        instructions: `1. Đọc mục tiêu và quy tắc riêng tư của khóa học. Xác nhận đã hiểu cách dùng dữ liệu giả định và cách tham gia diễn đàn.
2. Hoàn thành khảo sát tự đánh giá theo thang 1–5 (1 = chưa tự tin, 5 = rất tự tin).
3. Viết phản hồi ngắn cho ba câu hỏi định hướng (không cần nêu số tiền hoặc hoàn cảnh riêng tư).
4. Chuyển mong muốn thành một mục tiêu học tập cụ thể có thể kiểm tra.`,
        config: {
          privacyConfirm: "Tôi đã đọc quy tắc riêng tư của khóa học, hiểu rằng mọi bài tập có thể dùng dữ liệu giả định và không đưa thông tin tài chính nhạy cảm vào bài nộp.",
          scale: { min: 1, max: 5, minLabel: "Chưa tự tin", maxLabel: "Rất tự tin" },
          items: SURVEY_ITEMS,
          openQuestions: [
            { id: "o1", text: "Tôi muốn hiểu rõ hơn điều gì về chi tiêu?" },
            { id: "o2", text: "Một tình huống khiến việc lập kế hoạch khó khăn là gì?" },
            { id: "o3", text: "Sau khóa học, tôi muốn làm được việc gì?" },
          ],
          goal: {
            enabled: true,
            prompt: "Viết một mục tiêu học tập cá nhân có thể kiểm tra hoặc quan sát được",
            example: "Sau khóa học, tôi có thể lập bảng ngân sách tháng cho tình huống giả định và giải thích các lựa chọn phân bổ.",
          },
        },
      },
      {
        order: 2,
        title: "Quiz ôn tập: Quy tắc riêng tư & lộ trình khóa học",
        type: "QUIZ",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Kiểm tra nhanh hiểu biết về mục tiêu khóa học và quy tắc riêng tư trước khi bước sang Module 2.",
        config: {
          timeLimitSec: 30,
          speedBonus: true,
          shuffle: true,
          passPercent: 0,
          questions: [
            {
              id: "m1q1",
              type: "single",
              prompt: "Mục tiêu chính của khóa học “Quản lý chi tiêu cá nhân dành cho sinh viên” là gì?",
              options: [
                "Phát triển kỹ năng nhận diện, ghi chép, lập kế hoạch và xem lại quyết định dựa trên thông tin",
                "Áp dụng một tỷ lệ tiết kiệm cố định cho mọi sinh viên",
                "Khuyến nghị sản phẩm đầu tư tài chính phù hợp",
                "Xếp hạng sinh viên theo khả năng tiết kiệm",
              ],
              correct: [0],
              explanation: "Khóa học tập trung vào kỹ năng quản lý chi tiêu cơ bản qua dữ liệu giả định, không áp tỷ lệ cố định hay tư vấn đầu tư.",
            },
            {
              id: "m1q2",
              type: "single",
              prompt: "Thông tin nào KHÔNG ĐƯỢC đưa vào bài nộp trên LMS?",
              options: [
                "Dữ liệu giả định trong tình huống bài học",
                "Tên ngân hàng, số tài khoản, mã giao dịch hoặc thông tin đăng nhập",
                "Lý do giải thích thứ tự ưu tiên của nhân vật giả định",
                "Mục tiêu học tập cá nhân",
              ],
              correct: [1],
              explanation: "Để đảm bảo an toàn và riêng tư, không đưa bất kỳ thông tin ngân hàng hay giao dịch thật nhạy cảm nào lên LMS.",
            },
            {
              id: "m1q3",
              type: "truefalse",
              prompt: "Đúng hay Sai: Học quản lý chi tiêu nghĩa là phải cắt bỏ mọi hoạt động mang lại niềm vui.",
              options: ["Đúng", "Sai"],
              correct: [1],
              explanation: "Quản lý chi tiêu là lựa chọn cách sử dụng nguồn lực phù hợp bối cảnh, không phải cắt bỏ mọi niềm vui.",
            },
            {
              id: "m1q4",
              type: "single",
              prompt: "Mục tiêu học tập nào dưới đây là cụ thể và có thể kiểm tra được?",
              options: [
                "Tôi muốn biết thêm về tiền bạc",
                "Tôi muốn quản lý chi tiêu tốt hơn",
                "Sau khóa học, tôi có thể lập bảng ngân sách tháng cho tình huống giả định và giải thích các lựa chọn phân bổ",
                "Tôi muốn tiết kiệm thật nhiều",
              ],
              correct: [2],
              explanation: "Mục tiêu tốt nêu rõ hành động/sản phẩm quan sát được (lập bảng ngân sách và giải thích lựa chọn).",
            },
          ],
        },
      },
      {
        order: 3,
        title: "Đám mây từ khóa: Một từ mô tả cảm nhận của bạn về quản lý chi tiêu",
        type: "WORDCLOUD",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Hoạt động khởi động kiểu Mentimeter — gửi tối đa 3 từ khóa ngắn (hiển thị ẩn danh).",
        config: {
          prompt: "Khi nghĩ đến “quản lý chi tiêu sinh viên”, 1–3 từ/cụm từ đầu tiên xuất hiện trong bạn là gì?",
          maxEntries: 3,
        },
      },
      {
        order: 4,
        title: "Bảng cộng tác: Chia sẻ mục tiêu học tập (tự nguyện)",
        type: "BOARD",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Hoạt động kiểu Padlet — bạn có thể tự nguyện dán mục tiêu học tập của mình hoặc một câu hỏi muốn làm rõ (có thể chọn ẩn danh).",
        config: {
          prompt: "Dán mục tiêu học tập bạn đặt ra cho khóa học hoặc câu hỏi bạn muốn thảo luận cùng lớp.",
          columns: ["Mục tiêu của tôi", "Điều tôi muốn hiểu rõ hơn", "Gợi ý học tập"],
          allowAnonymous: true,
        },
      },
    ],
  },

  /* ============================== MODULE 2 ============================== */
  {
    order: 2,
    title: "Nhận diện nhu cầu và thói quen chi tiêu",
    summary: "Phân biệt nhu cầu, mong muốn, khoản phụ thuộc bối cảnh và phân loại cố định/biến đổi/phát sinh trong tình huống Minh.",
    objectives: [
      "Phân biệt nhu cầu, mong muốn và khoản chi phụ thuộc vào bối cảnh bằng lý do phù hợp.",
      "Phân loại khoản chi theo tính chất tương đối cố định, biến đổi hoặc phát sinh.",
      "Nhận diện một số yếu tố tình huống có thể ảnh hưởng đến quyết định chi tiêu.",
    ],
    format: "Học trực tuyến; tự học kết hợp hoạt động cá nhân và tương tác trên LMS.",
    durationLabel: "60–75 phút",
    estimatedMinutes: 65,
    readingTitle: "Tài liệu đọc: Phân loại khoản chi theo mục đích và hoàn cảnh",
    readingContent: `Phân loại khoản chi là một công cụ học tập giúp người lập kế hoạch thấy rõ mục đích và mức độ linh hoạt của từng khoản. Một cách phân loại là xem khoản đó phục vụ **nhu cầu** hay **mong muốn**. Nhu cầu thường gắn với điều kiện cơ bản để học tập, sinh hoạt hoặc thực hiện trách nhiệm. Mong muốn thường đem lại tiện nghi, trải nghiệm hoặc niềm vui và có thể có nhiều lựa chọn về thời điểm, mức chi hoặc phương án.

Ranh giới hai nhóm thay đổi theo hoàn cảnh. Thiết bị có thể là cần thiết nếu phục vụ hoạt động học tập bắt buộc; lựa chọn mẫu mã hoặc thời điểm mua có thể linh hoạt. Đi lại có thể là nhu cầu, nhưng phương tiện và tần suất thay đổi theo địa điểm ở và lịch học. Do đó, người học cần giải thích bối cảnh thay vì gắn nhãn tốt/xấu cho khoản chi.

Một cách phân loại khác xét tính chất theo thời gian:
- **Khoản tương đối cố định:** lặp lại thường xuyên và khó đổi ngay, như tiền thuê chỗ ở hoặc phí định kỳ.
- **Khoản biến đổi:** thay đổi theo nhu cầu hoặc lịch trình, như ăn uống, đi lại và tài liệu.
- **Khoản phát sinh:** xuất hiện không đều, như sửa chữa đồ dùng.

Cùng một khoản có thể thuộc nhiều trục phân loại cùng lúc.

Quyết định chi tiêu có thể chịu ảnh hưởng bởi kế hoạch, thói quen, cảm xúc, quảng cáo, áp lực nhóm và sự tiện lợi. Quan sát các yếu tố này nhằm hiểu lựa chọn và xem xét phương án khác, không nhằm tự trách. Khi chưa đủ thông tin, nên ghi nhận điều chưa biết thay vì vội kết luận cần cắt hay giữ một khoản.

Trong module này, người học phân tích tình huống của nhân vật hư cấu. Số tiền chỉ dùng để luyện phân loại và không đại diện cho mức chi tiêu khuyến nghị hay chuẩn của sinh viên.`,
    caseContent: `### Dữ liệu tình huống của Minh
Minh là sinh viên năm thứ hai, ở trọ gần trường. Trong một tháng, Minh dự kiến chi (đơn vị: nghìn đồng):

| Khoản mục | Số tiền dự kiến (nghìn đồng) |
|---|---:|
| Chỗ ở và phí sinh hoạt cố định | 2.400 |
| Ăn uống | 2.000 |
| Đi lại | 450 |
| In tài liệu và đồ dùng học tập | 250 |
| Điện thoại và dữ liệu mạng | 180 |
| Gặp bạn bè | 500 |
| Mua quần áo | 400 |
| Ứng dụng giải trí | 120 |
| Quà sinh nhật người thân | 300 |
| Sửa xe dự kiến | 350 |

*Các số liệu là dữ liệu hư cấu dùng để luyện phân tích. Đây không phải mức chi tiêu tiêu chuẩn.*`,
    deliverables: "Bảng phân loại đủ 10 khoản, phần giải thích hai trường hợp phụ thuộc bối cảnh và một phản tư ngắn.",
    completionCriteria: [
      "Phân loại gắn với mục đích và dữ kiện của tình huống.",
      "Nhận diện được tính linh hoạt hoặc yếu tố bối cảnh, không coi mọi khoản có một nhãn cố định.",
      "Đưa ra lựa chọn điều chỉnh khả thi, có giải thích.",
      "Trao đổi tôn trọng, không yêu cầu bạn học công khai thông tin tài chính.",
    ],
    supportNotes:
      "Giảng viên phản hồi vào tính hợp lý của lý do, điểm cần làm rõ và thông tin còn thiếu. Bạn học góp ý bằng câu hỏi “Bối cảnh nào làm cách phân loại này thay đổi?” hoặc “Có phương án nào giữ được mục đích chính không?”.",
    lmsNotes:
      "Đặt tài liệu đọc trước trang bài tập. Dùng bảng điền trực tiếp trên LMS. Bố trí diễn đàn nhóm sau hướng dẫn để người học hiểu nhiệm vụ trước khi trao đổi.",
    instructorNotes:
      "Không đưa đáp án duy nhất cho việc phân loại nhu cầu/mong muốn. Đánh giá chất lượng lập luận dựa trên tình huống. Nhắc người học các khoản chi khác nhau giữa các cá nhân và không dùng bảng này để khuyến nghị cắt giảm.",
    scopeNote: SCOPE_NOTE,
    discussionEnabled: true,
    activities: [
      {
        order: 1,
        title: "Bài tập thực hành: Phân loại khoản chi trong tình huống của Minh",
        type: "CLASSIFICATION",
        category: "CORE",
        required: true,
        estimatedMinutes: 30,
        instructions: `1. Đọc tình huống của Minh (sinh viên năm hai, ở trọ gần trường) và 10 khoản dự kiến chi.
2. Phân loại từng khoản theo hai trục: (a) Nhu cầu / Mong muốn / Phụ thuộc bối cảnh và (b) Cố định / Biến đổi / Phát sinh; ghi lý do bằng một câu ngắn và lựa chọn có thể điều chỉnh nếu cần.
3. Chọn **hai khoản** có thể được phân loại khác nhau ở bối cảnh khác, giải thích: mục đích, yếu tố bối cảnh và thông tin cần biết thêm.
4. Viết phản tư ngắn và nộp bài.`,
        config: {
          intro:
            "Minh là sinh viên năm thứ hai, ở trọ gần trường. Hãy phân loại 10 khoản dự kiến chi trong một tháng của Minh dựa trên dữ kiện tình huống.",
          unit: "nghìn đồng",
          items: [
            { id: "m1", label: "Chỗ ở và phí sinh hoạt cố định", amount: 2400 },
            { id: "m2", label: "Ăn uống", amount: 2000 },
            { id: "m3", label: "Đi lại", amount: 450 },
            { id: "m4", label: "In tài liệu và đồ dùng học tập", amount: 250 },
            { id: "m5", label: "Điện thoại và dữ liệu mạng", amount: 180 },
            { id: "m6", label: "Gặp bạn bè", amount: 500 },
            { id: "m7", label: "Mua quần áo", amount: 400 },
            { id: "m8", label: "Ứng dụng giải trí", amount: 120 },
            { id: "m9", label: "Quà sinh nhật người thân", amount: 300 },
            { id: "m10", label: "Sửa xe dự kiến", amount: 350 },
          ],
          axes: [
            { id: "purpose", label: "Nhu cầu / Mong muốn / Bối cảnh", options: ["Nhu cầu", "Mong muốn", "Phụ thuộc bối cảnh"] },
            { id: "time", label: "Cố định / Biến đổi / Phát sinh", options: ["Cố định", "Biến đổi", "Phát sinh"] },
          ],
          requireReason: true,
          adjustColumn: true,
          contextExplanations: 2,
          reflectionPrompt: "Phản tư ngắn: Bạn nhận ra điều gì khi phân loại khoản chi theo bối cảnh thay vì gắn nhãn tốt/xấu?",
        },
      },
      {
        order: 2,
        title: "Thẻ ghi nhớ: Khái niệm phân loại khoản chi",
        type: "FLASHCARDS",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Hoạt động kiểu Quizlet — lật thẻ để ôn nhanh 6 khái niệm cốt lõi của Module 2.",
        config: {
          cards: [
            { id: "f1", front: "Nhu cầu", back: "Khoản chi gắn với điều kiện cơ bản để học tập, sinh hoạt hoặc thực hiện trách nhiệm." },
            { id: "f2", front: "Mong muốn", back: "Khoản chi đem lại tiện nghi, trải nghiệm hoặc niềm vui; thường có nhiều lựa chọn về thời điểm, mức chi hoặc phương án." },
            { id: "f3", front: "Khoản phụ thuộc bối cảnh", back: "Khoản mà ranh giới giữa nhu cầu và mong muốn thay đổi tùy hoàn cảnh, lịch học, nơi ở hoặc mục đích cụ thể." },
            { id: "f4", front: "Khoản tương đối cố định", back: "Lặp lại thường xuyên và khó thay đổi ngay trong ngắn hạn, ví dụ tiền thuê chỗ ở, phí định kỳ." },
            { id: "f5", front: "Khoản biến đổi", back: "Thay đổi theo nhu cầu hoặc lịch trình trong tháng, ví dụ ăn uống, đi lại, in tài liệu." },
            { id: "f6", front: "Khoản phát sinh", back: "Xuất hiện không đều và khó dự đoán chính xác thời điểm, ví dụ sửa chữa đồ dùng, sửa xe." },
          ],
        },
      },
      {
        order: 3,
        title: "Trò chơi ghép cặp: Khoản chi & tính chất thời gian",
        type: "MATCHING",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Hoạt động kiểu Wordwall — ghép đúng mỗi tình huống với nhóm phân loại phù hợp.",
        config: {
          pairs: [
            { id: "p1", left: "Tiền thuê trọ hằng tháng", right: "Khoản tương đối cố định — lặp lại đều và khó đổi ngay" },
            { id: "p2", left: "Ăn uống và đi lại theo lịch học", right: "Khoản biến đổi — thay đổi theo lịch trình từng tuần" },
            { id: "p3", left: "Sửa xe hoặc thay phụ kiện hỏng đột xuất", right: "Khoản phát sinh — xuất hiện không đều" },
            { id: "p4", left: "Mua quần áo mùa đông khi trời lạnh vs mua theo trào lưu", right: "Khoản phụ thuộc bối cảnh — mục đích quyết định phân loại" },
            { id: "p5", left: "Gói ứng dụng giải trí hằng tháng", right: "Thường là mong muốn nhưng có tính chất định kỳ" },
          ],
        },
      },
      {
        order: 4,
        title: "Bảng cộng tác: Yếu tố tình huống ảnh hưởng quyết định chi tiêu",
        type: "BOARD",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 10,
        instructions: "Chia sẻ ví dụ hư cấu/quan sát chung về các yếu tố tác động đến chi tiêu (không cần kể hoàn cảnh riêng tư).",
        config: {
          prompt: "Những yếu tố tình huống nào thường ảnh hưởng đến quyết định chi tiêu của sinh viên? Dán ví dụ vào cột tương ứng.",
          columns: ["Thói quen & tiện lợi", "Cảm xúc & quảng cáo", "Áp lực nhóm & bối cảnh"],
          allowAnonymous: true,
        },
      },
      {
        order: 5,
        title: "Thảo luận nhóm: Bối cảnh làm thay đổi cách phân loại",
        type: "DISCUSSION",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 10,
        instructions: "Trình bày một cách phân loại từ bảng của bạn và góp ý cho bạn học bằng câu hỏi gợi mở.",
        config: {
          prompt:
            "Chọn 1 khoản trong tình huống của Minh và nêu cách phân loại của bạn. Khi góp ý cho bạn học, hãy hỏi: “Bối cảnh nào làm cách phân loại này thay đổi?” hoặc “Có phương án nào giữ được mục đích chính không?”.",
        },
      },
    ],
  },

  /* ============================== MODULE 3 ============================== */
  {
    order: 3,
    title: "Theo dõi và phân loại thu–chi",
    summary: "Tạo sổ theo dõi từ 18 giao dịch mẫu, phân nhóm nhất quán, tính tổng thu/chi/chênh lệch và viết 3 nhận xét dựa trên dữ liệu.",
    objectives: [
      "Tạo được bảng theo dõi thu–chi với các trường thông tin cơ bản.",
      "Phân nhóm giao dịch nhất quán và tính đúng tổng thu, tổng chi, phần chênh lệch của dữ liệu mẫu.",
      "Viết nhận xét dựa trên dữ liệu, phân biệt quan sát với suy đoán.",
    ],
    format: "Học trực tuyến; tự học kết hợp hoạt động cá nhân và tương tác trên LMS.",
    durationLabel: "60–90 phút",
    estimatedMinutes: 75,
    readingTitle: "Tài liệu đọc: Theo dõi để có dữ liệu ra quyết định",
    readingContent: `Bảng theo dõi giúp chuyển các khoản thu–chi thành thông tin có thể xem lại. Nếu dựa hoàn toàn vào trí nhớ, một số khoản nhỏ hoặc không thường xuyên có thể bị bỏ sót. Một bảng đơn giản thường hiệu quả hơn một biểu mẫu quá nhiều cột vì dễ duy trì.

Các trường cơ bản gồm: **ngày**, **khoản mục**, **loại giao dịch thu/chi**, **số tiền**, **nhóm** và **ghi chú**. Có thể thêm tính chất cố định/biến đổi/phát sinh nếu câu hỏi học tập cần đến. Không cần ghi dữ liệu nhận diện, thông tin đăng nhập hay nội dung giao dịch nhạy cảm.

Khi nhóm giao dịch, hãy dùng tên nhóm nhất quán. Ví dụ, “đi xe buýt” và “gửi xe” có thể cùng nhóm **đi lại**. Việc nhóm quá chi tiết làm bảng khó đọc; việc nhóm quá rộng khiến khó nhận ra khoản nào cần xem lại. Người lập bảng có thể điều chỉnh nhóm sau khi nhìn thấy dữ liệu, nhưng cần ghi lại quy ước để so sánh được.

Có thể đọc bảng bằng cách hỏi nhóm nào xuất hiện thường xuyên, khoản nào dễ bị quên khi ước tính và khoản nào khác với dự kiến. Nhận xét cần dựa trên nhiều dòng dữ liệu và bối cảnh. **Một giao dịch đơn lẻ không đủ để kết luận về thói quen lâu dài.**

Bài thực hành dùng dữ liệu giả định. Người học không bắt buộc theo dõi giao dịch thật. Nếu tự chọn hoạt động mở rộng với dữ liệu cá nhân, chỉ chia sẻ tổng theo nhóm hoặc phần phản tư đã ẩn danh.`,
    caseContent: `### Tóm tắt dữ liệu mẫu (18 giao dịch, đơn vị: nghìn đồng)
- **Thu:** ngày 01 Gia đình hỗ trợ sinh hoạt (4.000), ngày 02 Học bổng (1.000).
- **Chi:** 16 giao dịch từ ngày 03 đến ngày 27 (tiền thuê chỗ ở, ăn uống, đi lại, tài liệu học tập, gói dữ liệu điện thoại, cà phê, in bài tập, mua thuốc, câu lạc bộ, sửa đồ dùng học tập).
- **Mốc kiểm tra phép tính:** tổng thu **5.000**; tổng chi **3.380**; chênh lệch thu trừ chi **1.620** (nghìn đồng).`,
    deliverables: "Bảng giao dịch được phân loại, tổng thu–chi và ba nhận xét có dẫn chứng.",
    completionCriteria: [
      "Dữ liệu được nhập đủ và không trùng lặp.",
      "Nhóm giao dịch nhất quán, có thể hiểu được.",
      "Phép tính tổng thu 5.000, tổng chi 3.380, chênh lệch 1.620 (nghìn đồng) chính xác.",
      "Nhận xét mô tả điều dữ liệu cho thấy, không khái quát quá mức.",
    ],
    supportNotes:
      "LMS trả kết quả tự kiểm tra cho câu hỏi tính toán, chỉ ra ô sai và hướng kiểm tra lại thay vì chỉ báo “sai”. Trên diễn đàn, bạn học hỏi “Dòng dữ liệu nào hỗ trợ nhận xét này?”.",
    lmsNotes: "Cung cấp bản mẫu trắng tải xuống (CSV) và bài tập điền trực tuyến; kèm quiz kiểm tra phép tính và diễn đàn nhận xét.",
    instructorNotes:
      "Đáp án kiểm tra dùng riêng cho người dạy: tổng thu 5.000; tổng chi 3.380; chênh lệch 1.620 nghìn đồng. Nhấn mạnh đây là kết quả của dữ liệu hư cấu, không phải mục tiêu tiết kiệm hay chuẩn chi tiêu.",
    scopeNote: SCOPE_NOTE,
    discussionEnabled: true,
    activities: [
      {
        order: 1,
        title: "Bài tập thực hành: Tạo sổ theo dõi từ dữ liệu mẫu",
        type: "LEDGER",
        category: "CORE",
        required: true,
        estimatedMinutes: 40,
        instructions: `1. Xem đủ 18 giao dịch mẫu (đơn vị nghìn đồng) trong bảng bên dưới.
2. Gán **Nhóm** nhất quán (nhà ở, ăn uống, đi lại, học tập, điện thoại, sức khỏe, hoạt động xã hội hoặc nguồn thu) và **Tính chất** cho từng giao dịch.
3. Tính tổng thu, tổng chi và phần chênh lệch rồi bấm **Kiểm tra phép tính**.
4. Viết ba nhận xét có dẫn chứng từ dòng dữ liệu; tải một bản mẫu trắng (CSV) để dùng khi cần ở Module 4.`,
        config: {
          unit: "nghìn đồng",
          transactions: [
            { id: "tx01", day: "01", label: "Gia đình hỗ trợ sinh hoạt", type: "income", amount: 4000 },
            { id: "tx02", day: "02", label: "Học bổng", type: "income", amount: 1000 },
            { id: "tx03", day: "03", label: "Tiền thuê chỗ ở", type: "expense", amount: 2200 },
            { id: "tx04", day: "04", label: "Ăn trưa", type: "expense", amount: 65 },
            { id: "tx05", day: "05", label: "Vé xe và gửi xe", type: "expense", amount: 35 },
            { id: "tx06", day: "06", label: "Mua tài liệu học tập", type: "expense", amount: 120 },
            { id: "tx07", day: "07", label: "Ăn uống trong ngày", type: "expense", amount: 95 },
            { id: "tx08", day: "08", label: "Gói dữ liệu điện thoại", type: "expense", amount: 100 },
            { id: "tx09", day: "10", label: "Cà phê gặp bạn", type: "expense", amount: 70 },
            { id: "tx10", day: "11", label: "Ăn uống trong ngày", type: "expense", amount: 90 },
            { id: "tx11", day: "13", label: "In bài tập", type: "expense", amount: 45 },
            { id: "tx12", day: "15", label: "Đi lại", type: "expense", amount: 40 },
            { id: "tx13", day: "17", label: "Mua thuốc thông thường", type: "expense", amount: 80 },
            { id: "tx14", day: "19", label: "Ăn uống trong ngày", type: "expense", amount: 100 },
            { id: "tx15", day: "21", label: "Vé hoạt động câu lạc bộ", type: "expense", amount: 60 },
            { id: "tx16", day: "23", label: "Sửa đồ dùng học tập", type: "expense", amount: 150 },
            { id: "tx17", day: "25", label: "Ăn uống trong ngày", type: "expense", amount: 95 },
            { id: "tx18", day: "27", label: "Đi lại", type: "expense", amount: 35 },
          ],
          groups: ["Nguồn thu", "Nhà ở", "Ăn uống", "Đi lại", "Học tập", "Điện thoại", "Sức khỏe", "Hoạt động xã hội"],
          natures: ["Nguồn thu", "Cố định", "Biến đổi", "Phát sinh"],
          observationPrompts: [
            "Nhóm khoản chi nào xuất hiện thường xuyên trong bảng dữ liệu? (Nêu dẫn chứng dòng/số lần)",
            "Khoản nào có thể là phát sinh hoặc khó dự đoán trước?",
            "Thông tin nào cần theo dõi thêm nếu lập kế hoạch cho tháng sau?",
          ],
        },
      },
      {
        order: 2,
        title: "Quiz ôn tập: Đọc dữ liệu thu–chi & phân biệt quan sát với suy đoán",
        type: "QUIZ",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Ôn lại nguyên tắc lập sổ theo dõi và cách rút nhận xét có căn cứ từ dữ liệu.",
        config: {
          timeLimitSec: 30,
          speedBonus: true,
          shuffle: true,
          passPercent: 0,
          questions: [
            {
              id: "m3q1",
              type: "single",
              prompt: "Vì sao một bảng theo dõi đơn giản thường hiệu quả hơn bảng quá nhiều cột?",
              options: [
                "Vì dễ duy trì ghi chép đều đặn hơn",
                "Vì không cần ghi số tiền",
                "Vì tự động tính tiết kiệm",
                "Vì không cần phân nhóm",
              ],
              correct: [0],
              explanation: "Biểu mẫu quá phức tạp dễ gây nản; bảng đơn giản với các trường cơ bản dễ duy trì hơn.",
            },
            {
              id: "m3q2",
              type: "single",
              prompt: "Nếu gom “vé xe buýt” vào nhóm Đi lại và “gửi xe” vào nhóm Khác, điều gì xảy ra?",
              options: [
                "Tên nhóm thiếu nhất quán, khó tổng hợp chính xác nhóm Đi lại",
                "Tổng chi bị sai",
                "Không ảnh hưởng gì",
                "Tổng thu tăng lên",
              ],
              correct: [0],
              explanation: "Đặt tên nhóm nhất quán giúp đọc tổng hợp theo nhóm chính xác và so sánh được qua các kỳ.",
            },
            {
              id: "m3q3",
              type: "single",
              prompt: "Nhận xét nào sau đây là QUAN SÁT dựa trên dữ liệu (không phải suy đoán quá mức)?",
              options: [
                "Người này tiêu quá hoang phí vì có một lần đi cà phê 70 nghìn đồng",
                "Nhóm ăn uống xuất hiện 5 dòng trong dữ liệu mẫu với tổng 445 nghìn đồng",
                "Chắc chắn tháng sau người này sẽ hết tiền",
                "Người này không biết quản lý tài chính",
              ],
              correct: [1],
              explanation: "Quan sát mô tả trực tiếp điều dữ liệu cho thấy kèm dẫn chứng, không phán xét hay suy đoán từ một giao dịch đơn lẻ.",
            },
          ],
        },
      },
      {
        order: 3,
        title: "Thẻ ghi nhớ: Các trường thông tin của sổ theo dõi thu–chi",
        type: "FLASHCARDS",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Ôn lại vai trò của từng cột trong bảng theo dõi thu–chi.",
        config: {
          cards: [
            { id: "c1", front: "Ngày", back: "Giúp biết thời điểm phát sinh giao dịch và nhận ra chu kỳ lặp lại." },
            { id: "c2", front: "Loại giao dịch (Thu / Chi)", back: "Tách bạch dòng tiền đi vào và đi ra để không cộng gộp nhầm." },
            { id: "c3", front: "Nhóm giao dịch", back: "Đặt tên nhất quán (ăn uống, đi lại, học tập...) để tổng hợp và so sánh." },
            { id: "c4", front: "Tính chất (Cố định / Biến đổi / Phát sinh)", back: "Hỗ trợ đánh giá mức độ linh hoạt khi lập ngân sách ở Module 4." },
            { id: "c5", front: "Quy ước phân nhóm", back: "Khi điều chỉnh nhóm, cần ghi lại quy ước để các tháng sau vẫn so sánh được." },
          ],
        },
      },
    ],
  },

  /* ============================== MODULE 4 ============================== */
  {
    order: 4,
    title: "Lập ngân sách và điều chỉnh kế hoạch",
    summary: "Lập ngân sách tháng hai bước cho tình huống của An (6.300 → giảm thu 300 & sửa xe 500) và giải thích phương án điều chỉnh.",
    objectives: [
      "Lập được ngân sách tháng cho tình huống giả định, thể hiện nguồn tiền và nhóm phân bổ chính.",
      "Kiểm tra được tổng phân bổ so với tổng nguồn tiền và giải thích thứ tự ưu tiên dựa trên dữ kiện.",
      "Điều chỉnh kế hoạch khi đồng thời có khoản thu giảm và khoản chi phát sinh.",
    ],
    format: "Học trực tuyến; tự học kết hợp hoạt động cá nhân và tương tác trên LMS.",
    durationLabel: "90 phút",
    estimatedMinutes: 90,
    readingTitle: "Tài liệu đọc: Lập ngân sách theo mục tiêu và nguồn lực",
    readingContent: `Ngân sách là kế hoạch phân bổ nguồn lực trong một giai đoạn. Kế hoạch cần đủ cụ thể để có thể theo dõi, nhưng vẫn có thể điều chỉnh khi dữ kiện thay đổi. **Không có một tỷ lệ ngân sách áp dụng cho mọi sinh viên**; cách phân bổ phụ thuộc vào hoàn cảnh và mục tiêu trong tình huống.

Bước đầu tiên là xác định các nguồn tiền và thời điểm nhận. Nên phân biệt khoản tương đối chắc chắn với khoản còn phụ thuộc điều kiện. Nếu khoản thu chưa chắc chắn, ghi rõ giả định để tránh lập kế hoạch dựa trên số tiền chưa có.

Tiếp theo, ghi các khoản cần ưu tiên và nghĩa vụ có thời hạn. Sau đó ước tính các khoản biến đổi dựa trên dữ liệu theo dõi hoặc thông tin của tình huống. Ghi chú khoản nào là ước tính để có thể xem lại sau khi có dữ liệu thực tế.

Khi nguồn lực cho phép, người lập kế hoạch có thể phân bổ một phần cho khoản dự phòng hoặc mục tiêu. Không bắt buộc phải dùng tỷ lệ cố định. Nếu tổng khoản dự kiến vượt nguồn tiền, cần xem lại giả định, thứ tự ưu tiên và khả năng điều chỉnh từng khoản.

**Phép kiểm tra cơ bản:** Tổng nguồn tiền − Tổng phân bổ = Phần còn lại chưa phân bổ.
- Nếu phần này **âm**: kế hoạch chưa cân đối.
- Nếu phần này **dương**: người lập kế hoạch cần quyết định rõ phần còn lại được giữ cho mục đích nào hoặc chưa phân bổ.

Khi có phát sinh, cập nhật cả phía nguồn tiền và phía khoản chi. Xác định mức độ ưu tiên, thời hạn, tính linh hoạt và phương án thay thế. Bài học tập trung vào cách phân tích và giải thích quyết định trong tình huống, không đưa lời khuyên tài chính cá nhân.`,
    caseContent: `### Tình huống thực hành: Ngân sách tháng của An
An là sinh viên sống xa gia đình. Nguồn tiền dự kiến trong tháng gồm gia đình hỗ trợ **4.500** nghìn đồng, thu nhập làm thêm **1.500** nghìn đồng và khoản chuyển sang từ tháng trước **300** nghìn đồng. **Tổng nguồn tiền ban đầu là 6.300 nghìn đồng.**

| Khoản mục | Ước tính (nghìn đồng) | Ghi chú |
|---|---:|---|
| Chỗ ở và phí sinh hoạt | 2.300 | Hạn thanh toán đầu tháng |
| Ăn uống | 1.600 | Thay đổi theo lịch học |
| Đi lại | 400 | Phụ thuộc số ngày đến trường |
| Học tập | 350 | Sách, in ấn, vật dụng |
| Điện thoại và Internet | 180 | Khoản định kỳ |
| Sức khỏe/cá nhân | 250 | Ước tính |
| Gặp gỡ và hoạt động xã hội | 450 | Có thể điều chỉnh |
| Dự phòng hoặc mục tiêu | Chưa phân bổ | Người học tự nêu lựa chọn |

*Trong bài tập bên dưới, sau khi hoàn thành Bước 1, bạn sẽ mở Bước 2 để nhận sự kiện phát sinh (giảm thu làm thêm và phát sinh sửa xe).*`,
    deliverables: "Bảng ngân sách ban đầu; bảng cập nhật sau phát sinh; đoạn giải thích lựa chọn và kiểm tra tổng.",
    completionCriteria: [
      "Đủ nguồn tiền và các nhóm khoản chi chính.",
      "Tính đúng tổng nguồn tiền ban đầu 6.300 và tổng sau khi giảm thu còn 6.000 nghìn đồng.",
      "Nhận ra tổng khoản đã nêu sau phát sinh là 6.030 nghìn đồng trước điều chỉnh, cao hơn nguồn tiền 30 nghìn đồng.",
      "Điều chỉnh xử lý được chênh lệch và giải thích dựa trên tính linh hoạt, ưu tiên và dữ kiện.",
      "Trình bày rõ; không dùng số liệu thật hay đưa thông tin nhận diện cá nhân.",
    ],
    supportNotes:
      "Bạn học dùng ba câu hỏi: tổng đã khớp chưa; lý do ưu tiên dựa trên dữ kiện nào; phương án điều chỉnh giải quyết chênh lệch ra sao. Giảng viên phản hồi bằng rubric, nêu một điểm làm tốt, một phép tính cần kiểm tra và một câu hỏi giúp người học cân nhắc tác động.",
    lmsNotes:
      "Tổ chức bài tập theo hai bước để người học hoàn thiện bản ban đầu rồi mở sự kiện phát sinh và cập nhật. Đính kèm rubric 6 tiêu chí (24 điểm).",
    instructorNotes:
      "Không chấm theo số tiền An dành cho tiết kiệm hoặc hoạt động xã hội. Chấm độ chính xác, khả năng sử dụng dữ kiện, sự nhất quán và giải thích lựa chọn. Nhắc rõ tình huống không phải tư vấn tài chính hoặc khuyến nghị áp dụng cho người học.",
    scopeNote: SCOPE_NOTE,
    discussionEnabled: true,
    activities: [
      {
        order: 1,
        title: "Bài tập thực hành: Lập và điều chỉnh ngân sách tháng cho tình huống của An",
        type: "BUDGET",
        category: "CORE",
        required: true,
        estimatedMinutes: 60,
        maxScore: 24,
        instructions: `1. **Bước 1:** Lập bảng ngân sách ban đầu (nguồn 6.300 nghìn đồng), ghi ưu tiên, mức linh hoạt, lý do; quyết định phần dự phòng/mục tiêu (hoặc để chưa phân bổ) và viết đoạn giải thích 100–150 từ về ba ưu tiên của An.
2. **Bước 2:** Bấm **Mở sự kiện phát sinh** (thu nhập làm thêm giảm 300 còn 1.200; phát sinh sửa xe 500). Đề xuất phương án điều chỉnh cân đối (≤ 6.000 nghìn đồng), ghi rõ khoản giữ/giảm/hoãn/thay thế cùng tác động.
3. Kiểm tra lại tổng trước khi nộp.`,
        config: {
          unit: "nghìn đồng",
          intro:
            "An là sinh viên sống xa gia đình. Hãy lập ngân sách tháng ban đầu rồi xử lý sự kiện phát sinh mà không giả định thêm thu nhập hay nghĩa vụ chưa nêu.",
          sources: [
            { id: "s1", label: "Gia đình hỗ trợ", amount: 4500 },
            { id: "s2", label: "Thu nhập làm thêm", amount: 1500 },
            { id: "s3", label: "Chuyển sang từ tháng trước", amount: 300 },
          ],
          items: [
            { id: "b1", label: "Chỗ ở và phí sinh hoạt", amount: 2300, note: "Hạn thanh toán đầu tháng" },
            { id: "b2", label: "Ăn uống", amount: 1600, note: "Thay đổi theo lịch học" },
            { id: "b3", label: "Đi lại", amount: 400, note: "Phụ thuộc số ngày đến trường" },
            { id: "b4", label: "Học tập", amount: 350, note: "Sách, in ấn, vật dụng" },
            { id: "b5", label: "Điện thoại và Internet", amount: 180, note: "Khoản định kỳ" },
            { id: "b6", label: "Sức khỏe/cá nhân", amount: 250, note: "Ước tính" },
            { id: "b7", label: "Gặp gỡ và hoạt động xã hội", amount: 450, note: "Có thể điều chỉnh" },
          ],
          reserveLabel: "Dự phòng hoặc mục tiêu",
          priorities: ["Cao", "Trung bình", "Thấp"],
          explanation: {
            prompt: "Viết đoạn giải thích (100–150 từ) về ba ưu tiên của An và lý do (chỉ căn cứ dữ kiện đã cho)",
            minWords: 100,
            maxWords: 150,
          },
          event: {
            description:
              "Sự kiện cập nhật: thu nhập làm thêm thực tế thấp hơn kế hoạch 300 nghìn đồng (còn 1.200 nghìn đồng). An phát sinh chi phí sửa xe 500 nghìn đồng. Tổng nguồn tiền mới là 6.000 nghìn đồng; nếu giữ nguyên các khoản ban đầu (5.530) cộng sửa xe (500) sẽ thành 6.030 nghìn đồng, vượt nguồn tiền 30 nghìn đồng trước khi tính khoản dự phòng.",
            sourceChanges: [{ id: "s2", newAmount: 1200 }],
            newItems: [{ id: "ev1", label: "Sửa xe / phát sinh", amount: 500 }],
          },
          actions: ["Giữ", "Giảm", "Hoãn", "Thay thế"],
        },
        rubric: [
          { id: "r1", title: "Đủ thành phần", description: "Có đủ nguồn tiền, các nhóm khoản chi chính và khoản phát sinh.", maxPoints: 4 },
          { id: "r2", title: "Tính toán và nhất quán", description: "Đúng nguồn 6.300 → 6.000; nhận ra tổng 6.030 vượt 30; tổng sau điều chỉnh khớp.", maxPoints: 4 },
          { id: "r3", title: "Lý do ưu tiên dựa trên dữ kiện", description: "Giải thích 3 ưu tiên rõ ràng, không giả định thêm thu nhập/nghĩa vụ ngoài đề.", maxPoints: 4 },
          { id: "r4", title: "Xử lý phát sinh hợp lý", description: "Phương án cân đối được chênh lệch, nêu rõ giữ/giảm/hoãn/thay thế và tác động.", maxPoints: 4 },
          { id: "r5", title: "Trình bày rõ ràng", description: "Bảng dễ đọc, ghi rõ mục đích phần còn lại/dự phòng.", maxPoints: 4 },
          { id: "r6", title: "Nguyên tắc riêng tư", description: "Dùng dữ liệu giả định, không đưa số liệu hay thông tin nhận diện cá nhân thật.", maxPoints: 4 },
        ],
      },
      {
        order: 2,
        title: "Nộp tệp bảng ngân sách / minh chứng đính kèm (tùy chọn)",
        type: "ASSIGNMENT",
        category: "CORE",
        required: false,
        estimatedMinutes: 10,
        instructions: "Nếu bạn lập bảng ngân sách trên Excel/Word hoặc xuất ra PDF, có thể đính kèm tệp tại đây để giảng viên góp ý thêm.",
        config: {
          prompt: "Đính kèm tệp bảng tính (.xlsx/.csv) hoặc tài liệu (.pdf/.docx) cho tình huống giả định của An (không đính kèm sao kê hay giao dịch thật).",
          requireFile: true,
          maxFiles: 3,
          allowedNote: "Hỗ trợ PDF, Word, Excel, PowerPoint, CSV, PNG/JPG, ZIP – tối đa 10 MB/tệp.",
        },
      },
      {
        order: 3,
        title: "Quiz ôn tập: Kiểm tra logic ngân sách & xử lý phát sinh",
        type: "QUIZ",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Kiểm tra nhanh tư duy kiểm tra tổng và xử lý khi ngân sách vượt nguồn.",
        config: {
          timeLimitSec: 30,
          speedBonus: true,
          shuffle: true,
          passPercent: 0,
          questions: [
            {
              id: "m4q1",
              type: "single",
              prompt: "Nếu (Tổng nguồn tiền − Tổng phân bổ) cho kết quả ÂM, điều đó có nghĩa gì?",
              options: [
                "Kế hoạch chưa cân đối, cần xem lại giả định, thứ tự ưu tiên và khoản linh hoạt",
                "Kế hoạch đã hoàn thành tốt",
                "Cần vay ngay để bù phần âm",
                "Bỏ qua khoản phát sinh",
              ],
              correct: [0],
              explanation: "Phần còn lại âm nghĩa là tổng phân bổ đang vượt nguồn lực hiện có, cần rà soát lại các khoản.",
            },
            {
              id: "m4q2",
              type: "single",
              prompt: "Vì sao cần ghi rõ giả định đối với các khoản thu chưa chắc chắn (như làm thêm)?",
              options: [
                "Để tránh lập kế hoạch chi tiêu cứng nhắc dựa trên số tiền chưa chắc chắn sẽ có",
                "Để tăng tổng nguồn tiền trên giấy",
                "Để loại bỏ hoàn toàn khoản thu đó",
                "Vì bắt buộc phải có tỷ lệ 50/30/20",
              ],
              correct: [0],
              explanation: "Ghi rõ giả định giúp nhận diện rủi ro giảm thu và chuẩn bị phương án điều chỉnh sớm.",
            },
            {
              id: "m4q3",
              type: "single",
              prompt: "Trong tình huống của An, sau khi giảm thu 300 và thêm sửa xe 500, mức chênh lệch vượt nguồn trước khi tính dự phòng là bao nhiêu?",
              options: ["30 nghìn đồng", "300 nghìn đồng", "500 nghìn đồng", "770 nghìn đồng"],
              correct: [0],
              explanation: "Nguồn mới = 6.300 − 300 = 6.000; các khoản ban đầu (5.530) + sửa xe (500) = 6.030 → vượt 30 nghìn đồng.",
            },
          ],
        },
      },
      {
        order: 4,
        title: "Trò chơi ghép cặp: Tình huống phát sinh & bước phân tích",
        type: "MATCHING",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Ghép mỗi tình huống thay đổi với bước phân tích phù hợp.",
        config: {
          pairs: [
            { id: "p1", left: "Thu nhập làm thêm thấp hơn dự kiến", right: "Cập nhật lại tổng nguồn tiền phía thu trước khi phân bổ" },
            { id: "p2", left: "Chi phí sửa xe đột xuất cần thanh toán ngay", right: "Cập nhật phía chi và kiểm tra tổng phân bổ so với nguồn mới" },
            { id: "p3", left: "Khoản có hạn thanh toán đầu tháng (tiền nhà)", right: "Xem xét mức ưu tiên cao và tính linh hoạt thấp" },
            { id: "p4", left: "Phần nguồn tiền còn dương sau phân bổ", right: "Quyết định rõ giữ cho dự phòng/mục tiêu hay ghi nhận chưa phân bổ" },
          ],
        },
      },
    ],
  },

  /* ============================== MODULE 5 ============================== */
  {
    order: 5,
    title: "Tổng kết: Duy trì kế hoạch và tự đánh giá",
    summary: "Hoàn thiện hồ sơ học tập, so sánh khảo sát đầu/cuối khóa, viết phản tư 150–200 từ, lập kế hoạch hành động 2 tuần và trả lời 5 câu hỏi cuối khóa.",
    objectives: [
      "Tổng hợp được quy trình nhận diện, theo dõi, lập và điều chỉnh kế hoạch chi tiêu.",
      "Tự đánh giá sự thay đổi về mức độ tự tin dựa trên cùng bộ câu hỏi đầu vào.",
      "Viết được một kế hoạch hành động nhỏ, có thời điểm thực hiện và dấu hiệu hoàn thành.",
    ],
    format: "Học trực tuyến; tự học kết hợp hoạt động cá nhân và tương tác trên LMS.",
    durationLabel: "45–60 phút",
    estimatedMinutes: 55,
    readingTitle: "Tài liệu đọc: Xem lại sai khác để học và điều chỉnh",
    readingContent: `Sau khi lập kế hoạch, người học có thể xem lại sau một khoảng thời gian phù hợp. Việc so sánh dự kiến với dữ liệu ghi nhận giúp nhận ra giả định nào hợp lý, khoản nào biến động và thông tin nào cần bổ sung cho lần lập kế hoạch tiếp theo.

Khi xem lại, hãy dùng **câu hỏi mô tả thay vì phán xét**:
- Khoản nào gần với dự kiến?
- Khoản nào khác và vì sao?
- Sai khác đến từ sự kiện bất thường hay mẫu lặp lại?
- Có khoản nào cần ước tính khác?
- Mục tiêu nào cần điều chỉnh theo hoàn cảnh mới?

Một sai khác không tự động cho thấy kế hoạch thất bại. Nó có thể phản ánh dữ liệu thiếu, lịch trình đổi hoặc phát sinh ngoài dự kiến.

Kế hoạch duy trì nên vừa sức và có thời điểm cụ thể. Người học có thể chọn ghi nhận theo tuần, xem lại một nhóm khoản chi hoặc đặt nhắc lịch. Nếu bỏ lỡ một lần, có thể tiếp tục từ kỳ tiếp theo. Mục tiêu là xây dựng kỹ năng xem lại thông tin và ra quyết định, không phải theo đuổi một con số áp dụng chung.

Nếu người học gặp khó khăn ảnh hưởng đến nhu cầu thiết yếu, khóa học không cung cấp giải pháp tài chính cá nhân. Người học có thể trao đổi với người thân, cố vấn học tập hoặc tìm hiểu kênh hỗ trợ sinh viên chính thức của trường. Không cần chia sẻ tình trạng riêng tư với lớp để hoàn thành module.

Hồ sơ cuối khóa gồm các sản phẩm học tập từ module trước, khảo sát tự đánh giá sau khóa và một kế hoạch hành động ngắn. Người học có thể nộp dữ liệu giả định và chỉ phản tư về kỹ năng đã học.`,
    caseContent: "",
    deliverables: "Hồ sơ học tập, so sánh khảo sát đầu/cuối, phản tư cuối khóa, kế hoạch hành động hai tuần và câu trả lời kiểm tra cuối khóa.",
    completionCriteria: [
      "Hồ sơ có các sản phẩm cốt lõi của Module 2–4.",
      "Phản tư nêu được bằng chứng học tập và ít nhất một điểm cần tiếp tục rèn luyện.",
      "Kế hoạch hành động có việc cụ thể, thời điểm và dấu hiệu hoàn thành.",
      "Thực hiện nguyên tắc bảo mật, không đưa thông tin tài chính nhạy cảm vào hồ sơ.",
    ],
    supportNotes:
      "Giảng viên phản hồi mức độ hoàn thành, cách sử dụng dữ liệu và tính cụ thể của kế hoạch hành động. Kết thúc khóa học bằng một gợi ý bước tiếp theo. Không đặt mục tiêu tài chính chung cho cả lớp và không đưa khuyến nghị đầu tư.",
    lmsNotes:
      "Bố trí checklist hồ sơ cuối khóa, khảo sát cuối khóa (tự so sánh với Module 1), bài phản tư + kế hoạch hành động 2 tuần và 5 câu hỏi kiểm tra cuối khóa.",
    instructorNotes:
      "Câu hỏi kiểm tra gợi ý: (1) Vì sao một khoản có thể được phân loại khác theo bối cảnh? (2) Cần làm gì nếu tổng phân bổ vượt nguồn tiền? (3) Vì sao cần ghi giả định về khoản thu chưa chắc chắn? (4) Nêu hai dữ kiện cần xem trước khi điều chỉnh. (5) Một giao dịch đơn lẻ có đủ để kết luận về thói quen lâu dài không? Giải thích.",
    scopeNote: SCOPE_NOTE,
    discussionEnabled: true,
    activities: [
      {
        order: 1,
        title: "Khảo sát tự đánh giá cuối khóa (so sánh với đầu vào)",
        type: "SURVEY",
        category: "CORE",
        required: true,
        estimatedMinutes: 10,
        instructions: "Hoàn thành lại cùng 5 phát biểu của Module 1. Bảng so sánh đầu vào ↔ cuối khóa chỉ phục vụ tự phản tư, không dùng để xếp hạng.",
        config: {
          scale: { min: 1, max: 5, minLabel: "Chưa tự tin", maxLabel: "Rất tự tin" },
          items: SURVEY_ITEMS,
          openQuestions: [],
          compareWithTitle: "Khảo sát đầu vào và mục tiêu học tập",
        },
      },
      {
        order: 2,
        title: "Hồ sơ cuối khóa, phản tư và kế hoạch hành động hai tuần",
        type: "REFLECTION",
        category: "CORE",
        required: true,
        estimatedMinutes: 25,
        instructions: `1. Kiểm tra checklist hồ sơ các sản phẩm cốt lõi từ Module 2–4.
2. Mở lại mục tiêu Module 1, tự đánh giá mức đạt và ghi một bằng chứng từ sản phẩm trong khóa học.
3. Viết phản tư khoảng 150–200 từ.
4. Hoàn thành mẫu kế hoạch hành động hai tuần gồm 6 nội dung cụ thể. Không đính kèm giao dịch thật.`,
        config: {
          sections: [
            {
              id: "portfolio",
              title: "1. Kiểm tra hồ sơ học tập (Module 2–4)",
              type: "portfolio",
              prompt: "Hệ thống tự động kiểm tra trạng thái các sản phẩm cốt lõi bạn đã nộp.",
            },
            {
              id: "goal_review",
              title: "2. Tự đánh giá mục tiêu học tập đã đặt ở Module 1",
              type: "goalReview",
              prompt: "Viết một bằng chứng cụ thể từ sản phẩm trong khóa học:",
              options: ["Đã đạt", "Đạt một phần", "Cần tiếp tục rèn luyện"],
            },
            {
              id: "final_reflection",
              title: "3. Phản tư cuối khóa (150–200 từ)",
              type: "textarea",
              prompt:
                "Gợi ý: kỹ năng nào rõ hơn; phần nào khó nhất; một điều sẽ làm khác khi lập kế hoạch lần tới; nội dung nào cần được hỗ trợ hoặc tìm hiểu thêm.",
              minWords: 150,
              maxWords: 200,
            },
            { id: "ap_what", title: "Kế hoạch 2 tuần – Việc tôi sẽ thử làm", type: "text", prompt: "Chọn một việc nhỏ, vừa sức (VD: ghi nhận 1 nhóm khoản chi theo tuần)." },
            { id: "ap_when", title: "Kế hoạch 2 tuần – Thời điểm / tần suất", type: "text", prompt: "VD: Tối Chủ nhật hằng tuần, 10 phút." },
            { id: "ap_tool", title: "Kế hoạch 2 tuần – Công cụ hoặc mẫu sẽ dùng", type: "text", prompt: "VD: Bảng mẫu CSV từ Module 3 hoặc sổ tay." },
            { id: "ap_done", title: "Kế hoạch 2 tuần – Dấu hiệu hoàn thành", type: "text", prompt: "Làm sao bạn biết mình đã hoàn thành sau 2 tuần?" },
            { id: "ap_obs", title: "Kế hoạch 2 tuần – Trở ngại có thể gặp", type: "text", prompt: "VD: Quên ghi chép những ngày bận lịch học." },
            { id: "ap_fix", title: "Kế hoạch 2 tuần – Cách xử lý nếu gặp trở ngại", type: "text", prompt: "VD: Đặt nhắc lịch điện thoại; nếu lỡ một lần thì tiếp tục kỳ sau." },
          ],
        },
      },
      {
        order: 3,
        title: "Câu hỏi kiểm tra cuối khóa (5 câu tự luận ngắn)",
        type: "SHORT_ANSWER",
        category: "CORE",
        required: true,
        estimatedMinutes: 15,
        instructions: "Trả lời ngắn gọn, dựa trên kiến thức và kỹ năng đã thực hành trong 5 module.",
        config: {
          questions: [
            { id: "c1", text: "Vì sao một khoản có thể được phân loại khác nhau theo bối cảnh?" },
            { id: "c2", text: "Nếu tổng phân bổ lớn hơn tổng nguồn tiền, bạn sẽ kiểm tra điều gì trước?" },
            { id: "c3", text: "Vì sao cần ghi rõ khoản thu chưa chắc chắn?" },
            { id: "c4", text: "Nêu hai dữ kiện cần xem trước khi điều chỉnh kế hoạch khi phát sinh." },
            { id: "c5", text: "Một giao dịch đơn lẻ có đủ để kết luận về thói quen lâu dài không? Giải thích." },
          ],
        },
      },
      {
        order: 4,
        title: "Quiz tổng kết toàn khóa (5 module)",
        type: "QUIZ",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 8,
        instructions: "Ôn tập tổng hợp kiến thức từ Module 1 đến Module 5.",
        config: {
          timeLimitSec: 30,
          speedBonus: true,
          shuffle: true,
          passPercent: 0,
          questions: [
            {
              id: "m5q1",
              type: "single",
              prompt: "Khi xem lại kế hoạch chi tiêu và thấy sai khác so với dự kiến, cách tiếp cận phù hợp là gì?",
              options: [
                "Dùng câu hỏi mô tả để tìm nguyên nhân (sự kiện bất thường, dữ liệu thiếu, mẫu lặp lại) rồi điều chỉnh",
                "Kết luận ngay rằng kế hoạch đã thất bại hoàn toàn",
                "Bỏ luôn việc theo dõi",
                "So sánh số tiền của mình với bạn cùng lớp",
              ],
              correct: [0],
              explanation: "Sai khác là thông tin giúp học và điều chỉnh giả định cho kỳ tiếp theo, không phải dấu hiệu thất bại.",
            },
            {
              id: "m5q2",
              type: "single",
              prompt: "Nếu bỏ lỡ một lần ghi chép theo kế hoạch duy trì 2 tuần, bạn nên làm gì?",
              options: [
                "Tiếp tục từ kỳ tiếp theo mà không tự trách",
                "Hủy toàn bộ kế hoạch",
                "Ước lượng bừa dữ liệu đã quên cho đủ dòng",
                "Đổi sang công cụ phức tạp hơn ngay lập tức",
              ],
              correct: [0],
              explanation: "Kế hoạch duy trì cần vừa sức; bỏ lỡ một lần có thể tiếp tục từ kỳ tiếp theo.",
            },
            {
              id: "m5q3",
              type: "single",
              prompt: "Một giao dịch đơn lẻ có đủ để kết luận về thói quen chi tiêu lâu dài không?",
              options: [
                "Không — cần quan sát nhiều dòng dữ liệu trong bối cảnh cụ thể",
                "Có — một giao dịch đã phản ánh đầy đủ thói quen",
                "Chỉ cần xem giao dịch lớn nhất",
                "Phụ thuộc vào số dư ngân hàng",
              ],
              correct: [0],
              explanation: "Một giao dịch đơn lẻ có thể là phát sinh bất thường, không đủ căn cứ kết luận thói quen dài hạn.",
            },
            {
              id: "m5q4",
              type: "single",
              prompt: "Nếu gặp khó khăn ảnh hưởng đến nhu cầu thiết yếu, người học nên làm gì?",
              options: [
                "Trao đổi với người thân, cố vấn học tập hoặc kênh hỗ trợ sinh viên chính thức của trường",
                "Chia sẻ sao kê ngân hàng lên diễn đàn lớp",
                "Tìm lời khuyên đầu tư trong khóa học",
                "Bắt buộc công khai hoàn cảnh riêng tư để hoàn thành module",
              ],
              correct: [0],
              explanation: "Khóa học không thay thế hỗ trợ tài chính cá nhân; hãy liên hệ người thân, cố vấn học tập hoặc kênh hỗ trợ chính thức của trường.",
            },
          ],
        },
      },
      {
        order: 5,
        title: "Bảng cộng tác: Một kỹ năng mình học được sau khóa học (tùy chọn)",
        type: "BOARD",
        category: "REVIEW",
        required: false,
        estimatedMinutes: 5,
        instructions: "Hoạt động chia sẻ tùy chọn cuối khóa — chỉ chia sẻ về kỹ năng, không cần nêu số liệu cá nhân.",
        config: {
          prompt: "Chia sẻ một kỹ năng bạn thấy rõ hơn sau 5 module hoặc một điều bạn sẽ áp dụng trong 2 tuần tới.",
          columns: ["Kỹ năng mình học được", "Điều mình sẽ thử trong 2 tuần tới"],
          allowAnonymous: true,
        },
      },
    ],
  },
];
