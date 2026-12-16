import { PrismaClient, type Prisma } from "@prisma/client";

const prisma = new PrismaClient();

const ANALYTIC_RUBRICS: Array<{ moduleOrder: number; type: string; rubric: unknown; maxScore: number }> = [
  {
    moduleOrder: 1,
    type: "SURVEY",
    maxScore: 12,
    rubric: [
      {
        id: "m1r1",
        title: "Hoàn thành khảo sát & phản hồi định hướng",
        description: "Trả lời đầy đủ 5 phát biểu tự đánh giá và 3 câu phản hồi ngắn.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Hoàn thành đủ 5 phát biểu và 3 câu phản hồi sâu sắc, bám sát bối cảnh học tập." },
          { points: 3, label: "Tốt", descriptor: "Hoàn thành đủ các mục, câu trả lời rõ ý nhưng còn ngắn gọn." },
          { points: 2, label: "Đạt", descriptor: "Hoàn thành phần khảo sát nhưng phản hồi ngắn còn sơ sài." },
          { points: 1, label: "Cần sửa", descriptor: "Thiếu câu trả lời hoặc trả lời chưa đúng trọng tâm." },
        ],
      },
      {
        id: "m1r2",
        title: "Tính cụ thể & khả năng kiểm tra của mục tiêu",
        description: "Mục tiêu nêu rõ hành động quan sát được, sản phẩm và bối cảnh.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Mục tiêu nêu đủ 3 thành phần: hành động quan sát được, sản phẩm cụ thể và bối cảnh áp dụng." },
          { points: 3, label: "Tốt", descriptor: "Nêu được hành động và sản phẩm, cần làm rõ thêm bối cảnh hoặc tiêu chí kiểm tra." },
          { points: 2, label: "Đạt", descriptor: "Mục tiêu còn hơi chung chung, chưa nêu rõ sản phẩm đầu ra." },
          { points: 1, label: "Cần sửa", descriptor: "Chỉ ghi chung chung kiểu “muốn biết thêm”, chưa thể kiểm tra được." },
        ],
      },
      {
        id: "m1r3",
        title: "Tuân thủ nguyên tắc riêng tư & dữ liệu giả định",
        description: "Xác nhận quy tắc riêng tư và không đưa thông tin tài chính nhạy cảm.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Đã xác nhận quy tắc riêng tư và tuân thủ tuyệt đối an toàn thông tin cá nhân." },
          { points: 3, label: "Tốt", descriptor: "Tuân thủ an toàn thông tin, chỉ nêu thông tin học tập cần thiết." },
          { points: 2, label: "Đạt", descriptor: "Còn nêu một số chi tiết cá nhân chưa cần thiết nhưng không nhạy cảm." },
          { points: 1, label: "Cần sửa", descriptor: "Có thông tin nhạy cảm cần gỡ bỏ theo quy tắc lớp học." },
        ],
      },
    ],
  },
  {
    moduleOrder: 2,
    type: "CLASSIFICATION",
    maxScore: 16,
    rubric: [
      {
        id: "m2r1",
        title: "Phân loại đủ 10 khoản chi trên 2 trục",
        description: "Gắn phân loại mục đích và tính chất thời gian với dữ kiện tình huống Minh.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Phân loại đủ 10 khoản trên cả 2 trục, nhất quán và gắn chặt dữ kiện sinh viên năm hai ở trọ gần trường." },
          { points: 3, label: "Tốt", descriptor: "Phân loại đủ 10 khoản, đa số hợp lý, còn 1–2 khoản giải thích chưa thật chặt." },
          { points: 2, label: "Đạt", descriptor: "Phân loại đủ nhưng lý do còn lặp lại hoặc chưa gắn bối cảnh." },
          { points: 1, label: "Cần sửa", descriptor: "Thiếu khoản hoặc phân loại mâu thuẫn với dữ kiện đề bài." },
        ],
      },
      {
        id: "m2r2",
        title: "Nhận diện tính linh hoạt & yếu tố bối cảnh",
        description: "Giải thích sâu 2 khoản có thể đổi phân loại theo hoàn cảnh.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Phân tích xuất sắc 2 khoản với đủ mục đích, yếu tố bối cảnh làm thay đổi và thông tin cần biết thêm." },
          { points: 3, label: "Tốt", descriptor: "Phân tích tốt 2 khoản, nêu được bối cảnh nhưng phần thông tin cần biết thêm còn mỏng." },
          { points: 2, label: "Đạt", descriptor: "Có nêu 2 khoản nhưng lập luận còn chung chung, thiên về nhãn cố định." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa giải thích đủ 2 khoản hoặc còn mang tính phán xét tốt/xấu." },
        ],
      },
      {
        id: "m2r3",
        title: "Phương án điều chỉnh khả thi",
        description: "Đề xuất lựa chọn linh hoạt giữ được mục đích chính.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Đề xuất phương án điều chỉnh cụ thể, thực tế, tôn trọng nhu cầu cơ bản và có lý do rõ ràng." },
          { points: 3, label: "Tốt", descriptor: "Phương án hợp lý ở phần lớn khoản chi linh hoạt." },
          { points: 2, label: "Đạt", descriptor: "Phương án còn chung chung (chỉ ghi “cắt giảm” mà không nêu cách)." },
          { points: 1, label: "Cần sửa", descriptor: "Thiếu phương án điều chỉnh hoặc đề xuất thiếu khả thi." },
        ],
      },
      {
        id: "m2r4",
        title: "Chất lượng phản tư & thái độ không phán xét",
        description: "Phản tư mô tả rõ bài học rút ra, không quy kết tiêu cực.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Phản tư sâu sắc, ngôn ngữ mô tả khách quan, thể hiện tư duy phân tích theo hoàn cảnh." },
          { points: 3, label: "Tốt", descriptor: "Phản tư rõ ràng, đúng tinh thần học tập không phán xét." },
          { points: 2, label: "Đạt", descriptor: "Phản tư ngắn, chủ yếu tóm tắt lại bài đọc." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa viết phản tư hoặc còn dùng ngôn ngữ quy kết." },
        ],
      },
    ],
  },
  {
    moduleOrder: 3,
    type: "LEDGER",
    maxScore: 16,
    rubric: [
      {
        id: "m3r1",
        title: "Tính nhất quán khi phân nhóm 18 giao dịch",
        description: "Gán nhóm và tính chất đồng nhất, dễ tổng hợp và so sánh.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "100% giao dịch được gán nhóm & tính chất nhất quán (cùng loại giao dịch vào cùng một nhóm)." },
          { points: 3, label: "Tốt", descriptor: "Đa số nhất quán, chỉ 1–2 dòng có thể gom hợp lý hơn." },
          { points: 2, label: "Đạt", descriptor: "Đủ 18 dòng nhưng đặt nhóm còn thiếu đồng nhất." },
          { points: 1, label: "Cần sửa", descriptor: "Bỏ sót giao dịch hoặc gộp nhầm Thu và Chi." },
        ],
      },
      {
        id: "m3r2",
        title: "Độ chính xác phép tính mẫu",
        description: "Tổng thu 5.000; tổng chi 3.380; chênh lệch 1.620 nghìn đồng.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Tính đúng cả 3 chỉ số (5.000 / 3.380 / 1.620 nghìn đồng)." },
          { points: 3, label: "Tốt", descriptor: "Đúng 2/3 chỉ số, nhầm nhẹ 1 phép tính." },
          { points: 2, label: "Đạt", descriptor: "Đúng 1/3 chỉ số, cần kiểm tra lại cách cộng từng loại." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa khớp phép tính, cần rà soát lại dữ liệu mẫu." },
        ],
      },
      {
        id: "m3r3",
        title: "Nhận xét dựa trên bằng chứng dữ liệu",
        description: "3 nhận xét nêu rõ dòng dữ liệu/con số hỗ trợ.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Cả 3 nhận xét đều trích dẫn dòng dữ liệu/số lần/tổng tiền cụ thể, lập luận chặt chẽ." },
          { points: 3, label: "Tốt", descriptor: "Đủ 3 nhận xét hợp lý, có dẫn chứng ở ít nhất 2 nhận xét." },
          { points: 2, label: "Đạt", descriptor: "Nhận xét còn mang tính khái quát, thiếu số liệu dẫn chứng." },
          { points: 1, label: "Cần sửa", descriptor: "Thiếu nhận xét hoặc suy đoán quá mức từ một giao dịch đơn lẻ." },
        ],
      },
      {
        id: "m3r4",
        title: "Đề xuất thông tin cần theo dõi cho kỳ sau",
        description: "Chỉ ra khoảng trống dữ liệu để chuẩn bị lập ngân sách.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Chỉ ra được các yếu tố bối cảnh cần ghi thêm (lịch học, chu kỳ định kỳ, khoản phát sinh)." },
          { points: 3, label: "Tốt", descriptor: "Nêu được 1–2 thông tin hữu ích cho kỳ sau." },
          { points: 2, label: "Đạt", descriptor: "Đề xuất còn chung chung." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa nêu thông tin cần theo dõi thêm." },
        ],
      },
    ],
  },
  {
    moduleOrder: 4,
    type: "BUDGET",
    maxScore: 24,
    rubric: [
      {
        id: "r1",
        title: "Đủ thành phần ngân sách",
        description: "Đủ nguồn tiền, 7 khoản chi ban đầu, dự phòng/mục tiêu và khoản sửa xe phát sinh.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Đầy đủ mọi nguồn tiền, khoản chi ban đầu, dự phòng và khoản phát sinh ở cả 2 bước." },
          { points: 3, label: "Tốt", descriptor: "Đủ các khoản chính, còn thiếu 1 ghi chú mục đích nhỏ." },
          { points: 2, label: "Đạt", descriptor: "Thiếu 1–2 dòng thông tin ở bước ban đầu hoặc bước điều chỉnh." },
          { points: 1, label: "Cần sửa", descriptor: "Bảng ngân sách chưa hoàn chỉnh, thiếu nhiều khoản." },
        ],
      },
      {
        id: "r2",
        title: "Tính toán chính xác & nhất quán",
        description: "Nguồn 6.300 → 6.000; nhận ra 6.030 vượt 30; tổng sau điều chỉnh cân đối ≤ 6.000.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Chính xác tuyệt đối mọi phép tính ở cả 2 bước; bảng sau điều chỉnh cân đối (còn lại ≥ 0)." },
          { points: 3, label: "Tốt", descriptor: "Cân đối được tổng sau điều chỉnh nhưng còn 1 sai sót nhỏ ở phần giải thích số liệu." },
          { points: 2, label: "Đạt", descriptor: "Tính đúng nguồn tiền nhưng tổng phân bổ sau điều chỉnh chưa thật khớp." },
          { points: 1, label: "Cần sửa", descriptor: "Tổng phân bổ vẫn vượt nguồn 6.000 hoặc tính sai nguồn tiền." },
        ],
      },
      {
        id: "r3",
        title: "Lý do ưu tiên dựa trên dữ kiện (100–150 từ)",
        description: "Giải thích 3 ưu tiên của An bám sát đề bài, không giả định thêm thu nhập/nghĩa vụ.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Giải thích sắc bén 3 ưu tiên dựa hoàn toàn vào dữ kiện đã cho, đúng độ dài 100–150 từ." },
          { points: 3, label: "Tốt", descriptor: "Nêu rõ 3 ưu tiên có căn cứ, độ dài hơi lệch nhẹ hoặc lý do thứ 3 còn ngắn." },
          { points: 2, label: "Đạt", descriptor: "Giải thích còn chung chung hoặc thêm giả định chưa có trong đề." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa giải thích đủ 3 ưu tiên hoặc thiếu căn cứ tình huống." },
        ],
      },
      {
        id: "r4",
        title: "Phương án xử lý phát sinh & tác động",
        description: "Ghi rõ khoản giữ/giảm/hoãn/thay thế và phân tích tác động có thể có.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Xử lý triệt để chênh lệch 30+, chỉ rõ hành động từng khoản và đánh giá tác động thực tế." },
          { points: 3, label: "Tốt", descriptor: "Xử lý được chênh lệch và nêu hành động rõ, phần tác động có thể đào sâu thêm." },
          { points: 2, label: "Đạt", descriptor: "Điều chỉnh được số liệu nhưng chưa giải thích rõ tác động của lựa chọn." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa xử lý được chênh lệch hoặc thiếu giải thích phương án." },
        ],
      },
      {
        id: "r5",
        title: "Trình bày rõ ràng, khoa học",
        description: "Ghi rõ mục đích phần còn lại/dự phòng, dễ theo dõi.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Trình bày mạch lạc, nhất quán đơn vị nghìn đồng, ghi rõ mục đích phần còn lại." },
          { points: 3, label: "Tốt", descriptor: "Dễ đọc, rõ ràng, chỉ thiếu 1–2 ghi chú nhỏ." },
          { points: 2, label: "Đạt", descriptor: "Trình bày ở mức cơ bản, còn chỗ chưa rõ mục đích phân bổ." },
          { points: 1, label: "Cần sửa", descriptor: "Trình bày rời rạc, khó đối chiếu giữa Bước 1 và Bước 2." },
        ],
      },
      {
        id: "r6",
        title: "Nguyên tắc riêng tư & phạm vi học tập",
        description: "Dùng dữ liệu giả định của An, không đưa thông tin nhận diện cá nhân thật.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Tuân thủ hoàn toàn nguyên tắc dữ liệu giả định và riêng tư." },
          { points: 3, label: "Tốt", descriptor: "Tuân thủ tốt, không lộ dữ liệu nhạy cảm." },
          { points: 2, label: "Đạt", descriptor: "Còn xen lẫn chi tiết cá nhân không cần thiết." },
          { points: 1, label: "Cần sửa", descriptor: "Đưa thông tin cá nhân/tài chính thật vào bài nộp." },
        ],
      },
    ],
  },
  {
    moduleOrder: 5,
    type: "REFLECTION",
    maxScore: 16,
    rubric: [
      {
        id: "m5r1",
        title: "Hoàn thiện hồ sơ & đối chiếu mục tiêu Module 1",
        description: "Đủ sản phẩm Module 2–4 và đánh giá mục tiêu kèm bằng chứng cụ thể.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Hồ sơ đủ sản phẩm cốt lõi Module 2–4; đánh giá mục tiêu Module 1 kèm bằng chứng cụ thể." },
          { points: 3, label: "Tốt", descriptor: "Đủ hồ sơ và có bằng chứng, có thể liên kết rõ hơn với mục tiêu ban đầu." },
          { points: 2, label: "Đạt", descriptor: "Còn thiếu 1 sản phẩm trong hồ sơ hoặc bằng chứng còn chung chung." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa hoàn thiện hồ sơ cốt lõi hoặc chưa đánh giá mục tiêu." },
        ],
      },
      {
        id: "m5r2",
        title: "Chiều sâu phản tư cuối khóa (150–200 từ)",
        description: "Nêu rõ kỹ năng tiến bộ, điểm khó, điều sẽ làm khác và nhu cầu rèn luyện tiếp.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Phản tư sâu sắc, đủ 4 gợi ý, dùng ngôn ngữ mô tả khách quan và nêu ít nhất 1 điểm cần rèn tiếp." },
          { points: 3, label: "Tốt", descriptor: "Phản tư rõ ràng, đủ ý chính, độ dài sát yêu cầu." },
          { points: 2, label: "Đạt", descriptor: "Phản tư còn ngắn hoặc thiên về kể lại thay vì rút ra bài học." },
          { points: 1, label: "Cần sửa", descriptor: "Chưa đáp ứng yêu cầu phản tư cuối khóa." },
        ],
      },
      {
        id: "m5r3",
        title: "Tính khả thi của kế hoạch hành động 2 tuần",
        description: "Đủ 6 nội dung: việc làm, thời điểm, công cụ, dấu hiệu hoàn thành, trở ngại, cách xử lý.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Kế hoạch vừa sức, cụ thể đủ 6 nội dung; dấu hiệu hoàn thành đo được và cách xử lý trở ngại thực tế." },
          { points: 3, label: "Tốt", descriptor: "Đủ 6 nội dung, rõ ràng, chỉ 1 mục có thể cụ thể hóa thêm." },
          { points: 2, label: "Đạt", descriptor: "Kế hoạch còn hơi rộng hoặc dấu hiệu hoàn thành chưa rõ." },
          { points: 1, label: "Cần sửa", descriptor: "Thiếu nhiều nội dung trong bảng kế hoạch 2 tuần." },
        ],
      },
      {
        id: "m5r4",
        title: "Bảo mật & không đưa giao dịch thật",
        description: "Chỉ phản tư về kỹ năng, không đính kèm thông tin tài chính nhạy cảm.",
        maxPoints: 4,
        levels: [
          { points: 4, label: "Xuất sắc", descriptor: "Tuân thủ hoàn toàn nguyên tắc bảo mật và phạm vi học tập." },
          { points: 3, label: "Tốt", descriptor: "Tuân thủ tốt." },
          { points: 2, label: "Đạt", descriptor: "Có chi tiết riêng tư không cần thiết." },
          { points: 1, label: "Cần sửa", descriptor: "Có thông tin nhạy cảm cần chỉnh sửa." },
        ],
      },
    ],
  },
];

async function main() {
  for (const item of ANALYTIC_RUBRICS) {
    const act = await prisma.activity.findFirst({
      where: { module: { order: item.moduleOrder }, type: item.type as never },
    });
    if (!act) continue;
    await prisma.activity.update({
      where: { id: act.id },
      data: { rubric: item.rubric as Prisma.InputJsonValue, maxScore: item.maxScore },
    });
    console.log(`Updated 4-level analytic rubric for Module ${item.moduleOrder} (${item.type}) — ${item.maxScore} pts`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
