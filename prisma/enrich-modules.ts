import { PrismaClient, type ActivityCategory, type ActivityType, type Prisma } from "@prisma/client";

const prisma = new PrismaClient();

const RICH_READINGS: Record<number, string> = {
  1: `## Bản chất của quản lý chi tiêu cá nhân
Quản lý chi tiêu là quá trình nhìn lại nguồn tiền đi vào và đi ra, xác định điều cần ưu tiên, rồi lựa chọn cách sử dụng nguồn lực phù hợp với một giai đoạn. Học quản lý chi tiêu **không có nghĩa là cắt bỏ mọi hoạt động mang lại niềm vui** hoặc phải dành một tỷ lệ cố định cho tiết kiệm. Mục tiêu của khóa học là phát triển kỹ năng nhận diện, ghi chép, lập kế hoạch và xem lại quyết định dựa trên thông tin.

Mỗi sinh viên có bối cảnh khác nhau: nơi ở (ký túc xá, ở trọ hay ở cùng gia đình), lịch học, phương tiện đi lại, nguồn hỗ trợ và trách nhiệm cá nhân đều làm thay đổi thứ tự ưu tiên. Vì vậy, khóa học sử dụng tình huống giả định và không xếp hạng sinh viên theo số tiền họ có hay mức chi tiêu.

## Bốn câu hỏi nền tảng cho mọi kế hoạch
Một kế hoạch chi tiêu dù đơn giản hay chi tiết đều có thể bắt đầu bằng 4 câu hỏi cốt lõi:

| Câu hỏi | Ý nghĩa thực hành | Thực hành ở đâu? |
|---|---|---|
| 1. Nguồn lực nào có trong giai đoạn này? | Nhận diện khoản chắc chắn và khoản phụ thuộc điều kiện | Module 3 & 4 |
| 2. Khoản nào cần ưu tiên trước? | Phân biệt nhu cầu cơ bản với khoản có thể linh hoạt | Module 2 |
| 3. Mục tiêu nào muốn dành nguồn lực? | Gắn việc phân bổ với mục đích học tập/đời sống cụ thể | Module 4 |
| 4. Xem lại kế hoạch ra sao khi hoàn cảnh đổi? | Điều chỉnh dựa trên dữ kiện thay vì tự trách | Module 4 & 5 |

## Cách viết mục tiêu học tập có thể kiểm tra
Một mục tiêu mơ hồ như *“Tôi muốn biết thêm về chi tiêu”* rất khó để tự đánh giá vào cuối khóa. Mục tiêu học tập tốt cần có **3 thành phần**:
- **Hành động quan sát được:** phân loại được, lập được bảng, tính đúng, giải thích được...
- **Sản phẩm cụ thể:** bảng phân loại, sổ theo dõi thu–chi, bảng ngân sách tháng...
- **Bối cảnh áp dụng:** trên tình huống giả định, trong một giai đoạn 1 tháng hoặc 2 tuần.

> **Ví dụ đạt yêu cầu:** “Sau khóa học, tôi có thể lập bảng ngân sách tháng cho tình huống giả định và giải thích rõ ba ưu tiên cùng phương án điều chỉnh khi phát sinh.”

## Quy tắc riêng tư và an toàn thông tin
Bài tập có thể hoàn thành hoàn toàn bằng dữ liệu giả định. Nếu sinh viên tự nguyện dùng dữ liệu cá nhân cho việc tự luyện ngoài lớp, tuyệt đối **không đưa tên ngân hàng, số tài khoản, mã giao dịch, thông tin đăng nhập hoặc dữ liệu của người khác** vào bài nộp hay diễn đàn. Khi góp ý cho bạn học, tập trung vào lập luận và câu hỏi làm rõ thay vì đánh giá hoàn cảnh riêng tư.`,

  2: `## Phân loại theo mục đích: Nhu cầu, Mong muốn & Bối cảnh
Phân loại khoản chi là một công cụ học tập giúp người lập kế hoạch nhìn rõ mục đích và độ linh hoạt của từng khoản:
- **Nhu cầu:** gắn với điều kiện cơ bản để học tập, sinh hoạt hoặc thực hiện trách nhiệm (chỗ ở, ăn uống cơ bản, học liệu bắt buộc).
- **Mong muốn:** đem lại tiện nghi, trải nghiệm hoặc niềm vui; thường có nhiều lựa chọn về thời điểm, mức chi hoặc phương án thay thế.
- **Phụ thuộc bối cảnh:** ranh giới giữa nhu cầu và mong muốn thay đổi theo hoàn cảnh. Ví dụ: cùng là “mua quần áo”, mua áo khoác ấm vào mùa đông có thể là nhu cầu, còn mua thêm theo trào lưu là mong muốn; cùng là “đi lại”, phương tiện và tần suất phụ thuộc khoảng cách từ nơi ở đến trường.

## Phân loại theo thời gian: Cố định, Biến đổi & Phát sinh
Bên cạnh mục đích, xét tính chất thời gian giúp bạn biết khoản nào khó đổi ngay và khoản nào có biên độ điều chỉnh:

| Tính chất | Đặc điểm nhận diện | Ví dụ minh họa | Mức độ linh hoạt |
|---|---|---|---|
| **Tương đối cố định** | Lặp lại đều đặn, khó thay đổi ngay trong ngắn hạn | Tiền thuê trọ, gói Internet cố định | Thấp trong tháng hiện tại |
| **Biến đổi** | Thay đổi theo lịch học, tần suất và lựa chọn hằng ngày | Ăn uống, đi lại, in tài liệu | Trung bình đến cao |
| **Phát sinh** | Xuất hiện không đều, khó dự đoán trước thời điểm | Sửa xe, mua thuốc, sửa đồ dùng học tập | Cần theo dõi & dự trù |

Cùng một khoản chi có thể nằm trên **nhiều trục phân loại cùng lúc** (ví dụ: *đi lại = nhu cầu trong tình huống + biến đổi theo lịch học*).

## Các yếu tố tình huống ảnh hưởng đến quyết định chi tiêu
Quyết định chi tiêu hằng ngày hiếm khi chỉ dựa trên tính toán thuần túy. Sáu yếu tố thường tác động gồm: **kế hoạch có sẵn, thói quen lặp lại, cảm xúc tức thời, quảng cáo/khuyến mãi, áp lực nhóm bạn và sự tiện lợi**.

Quan sát các yếu tố này nhằm **hiểu rõ lựa chọn và mở rộng phương án thay thế**, hoàn toàn không nhằm tự trách hay gắn nhãn “tốt/xấu”. Khi chưa đủ thông tin về tình huống, hãy ghi nhận **“thông tin cần biết thêm”** thay vì vội kết luận phải cắt hay giữ một khoản.`,

  3: `## Vì sao cần sổ theo dõi đơn giản và nhất quán?
Bảng theo dõi chuyển các khoản thu–chi rời rạc thành dữ liệu có thể kiểm chứng. Nếu chỉ dựa vào trí nhớ, các khoản nhỏ (gửi xe, in bài, cà phê) hoặc khoản phát sinh không đều rất dễ bị bỏ sót. Thực tế học tập cho thấy **một bảng đơn giản với 5–6 cột cơ bản hiệu quả hơn nhiều so với biểu mẫu quá phức tạp**, vì người học dễ duy trì ghi nhận đều đặn.

Các trường cơ bản gồm: **Ngày**, **Khoản mục**, **Loại giao dịch (Thu/Chi)**, **Số tiền (nghìn đồng)**, **Nhóm** và **Tính chất (Cố định/Biến đổi/Phát sinh)**. Tuyệt đối không ghi số tài khoản, thông tin đăng nhập hay dữ liệu nhạy cảm.

## Quy tắc đặt tên nhóm nhất quán
Đặt tên nhóm nhất quán giúp việc tổng hợp theo nhóm chính xác:
- **Tránh chia quá chi tiết:** Nếu tách “vé xe buýt”, “gửi xe”, “đổ xăng” thành 3 nhóm riêng, bảng sẽ rối và khó đọc tổng chi đi lại.
- **Tránh gom quá rộng:** Nếu gom ăn uống, học tập và giải trí vào chung nhóm “Sinh hoạt”, bạn sẽ không nhận ra nhóm nào đang biến động mạnh.
- **Ghi lại quy ước:** Có thể điều chỉnh tên nhóm sau khi nhìn thấy toàn bộ dữ liệu, nhưng cần ghi rõ quy ước để so sánh giữa các kỳ.

## Phân biệt Quan sát dựa trên dữ liệu với Suy đoán
Khi đọc sổ theo dõi, hãy luôn tự hỏi: *“Dòng dữ liệu nào hỗ trợ nhận xét này?”*

| Dạng nhận xét | Ví dụ | Đánh giá sư phạm |
|---|---|---|
| **Quan sát có dẫn chứng** | “Nhóm ăn uống xuất hiện 5 dòng (ngày 04, 07, 11, 19, 25) với tổng 445 nghìn đồng.” | Đúng phương pháp — mô tả điều dữ liệu cho thấy |
| **Suy đoán quá mức** | “Vì có một lần đi cà phê 70 nghìn đồng nên người này tiêu hoang phí.” | Cần tránh — một giao dịch đơn lẻ không đủ kết luận thói quen dài hạn |`,

  4: `## Ngân sách là bản kế hoạch linh hoạt, không phải khuôn cứng
Ngân sách là kế hoạch phân bổ nguồn lực trong một giai đoạn cụ thể. Kế hoạch cần đủ rõ để theo dõi được, nhưng phải đủ linh hoạt để điều chỉnh khi dữ kiện thay đổi. **Không có một tỷ lệ ngân sách cố định áp dụng cho mọi sinh viên** — cách phân bổ luôn phụ thuộc vào hoàn cảnh, thời hạn thanh toán và mục tiêu trong từng tình huống.

Quy trình lập ngân sách theo 4 bước:
1. **Xác định nguồn tiền & mức độ chắc chắn:** tách biệt khoản tương đối chắc chắn (hỗ trợ cố định, số dư chuyển sang) với khoản phụ thuộc điều kiện (làm thêm theo giờ) và ghi rõ giả định.
2. **Ghi các khoản ưu tiên & nghĩa vụ có hạn thanh toán:** tiền nhà, phí định kỳ, nhu cầu thiết yếu.
3. **Ước tính các khoản biến đổi:** dựa trên dữ liệu theo dõi từ sổ thu–chi hoặc thông tin tình huống, ghi chú rõ khoản nào là ước tính.
4. **Phân bổ phần còn lại (dự phòng hoặc mục tiêu):** nếu nguồn lực cho phép, quyết định rõ phần còn lại giữ cho mục đích nào hoặc để “chưa phân bổ”.

## Phép kiểm tra cân đối ngân sách
Phép kiểm tra cơ bản luôn là:
> **Phần còn lại = Tổng nguồn tiền − Tổng phân bổ**

- Nếu phần còn lại **âm (< 0):** kế hoạch chưa cân đối — cần kiểm tra lại giả định nguồn thu, thứ tự ưu tiên và biên độ điều chỉnh ở các khoản linh hoạt.
- Nếu phần còn lại **dương (> 0):** cần ghi rõ phần còn lại được giữ cho dự phòng/mục tiêu nào hay chưa phân bổ.

## Xử lý khi vừa giảm thu vừa phát sinh chi
Khi sự kiện bất ngờ xảy ra (ví dụ: thu nhập làm thêm giảm đồng thời phát sinh sửa xe), cần cập nhật **đồng thời cả phía nguồn tiền và phía khoản chi**, sau đó đối chiếu lại 4 yếu tố:
- **Mức độ ưu tiên** trong bối cảnh hiện tại;
- **Thời hạn thanh toán** (cần trả ngay hay có thể dời sang tháng sau);
- **Tính linh hoạt** của từng khoản mục;
- **Phương án thay thế & tác động đi kèm** (giữ nguyên, giảm mức chi, hoãn thời điểm hay thay thế phương án).`,

  5: `## Xem lại sai khác bằng câu hỏi mô tả thay vì phán xét
Sau khi thực hiện kế hoạch trong một khoảng thời gian, việc so sánh dự kiến với dữ liệu thực tế ghi nhận giúp bạn học cách ước tính sát hơn ở kỳ sau. Một sai khác **không tự động đồng nghĩa kế hoạch thất bại** — nó có thể phản ánh dữ liệu ban đầu còn thiếu, lịch học thay đổi hoặc sự kiện bất thường.

Hãy dùng bộ 5 câu hỏi mô tả:
- Khoản nào gần sát với dự kiến ban đầu?
- Khoản nào chênh lệch rõ và nguyên nhân cụ thể là gì?
- Sai khác đến từ sự kiện bất thường một lần hay mẫu lặp lại nhiều lần?
- Khoản nào cần điều chỉnh ước tính cho tháng tới?
- Mục tiêu nào cần cập nhật lại theo hoàn cảnh mới?

## Thiết kế kế hoạch duy trì hai tuần vừa sức
Thay vì đặt mục tiêu quá lớn dễ bỏ dở, kế hoạch duy trì nên bắt đầu thật nhỏ và có **thời điểm + dấu hiệu hoàn thành rõ ràng**:
- Chọn **1 việc nhỏ vừa sức** (ví dụ: ghi nhận nhóm ăn uống/đi lại vào tối Chủ nhật trong 10 phút).
- Xác định **công cụ đơn giản** (bảng mẫu CSV từ Module 3 hoặc sổ tay).
- Lường trước **trở ngại** (tuần thi bận rộn, quên ghi chép) và **cách xử lý** (đặt nhắc lịch; nếu lỡ một lần thì tiếp tục từ kỳ kế tiếp mà không tự trách).

## Kênh hỗ trợ & ranh giới phạm vi học tập
Khóa học tập trung rèn luyện kỹ năng lập kế hoạch và phản tư trên dữ liệu giả định, không cung cấp giải pháp tài chính cá nhân hay khuyến nghị đầu tư. Nếu trong đời sống thực tế sinh viên gặp khó khăn ảnh hưởng đến nhu cầu thiết yếu, hãy trao đổi với gia đình, cố vấn học tập hoặc tìm hiểu các kênh hỗ trợ sinh viên chính thức của **Trường Đại học Giáo dục – ĐHQGHN** (học bổng, hỗ trợ sinh viên, tư vấn tâm lý – học tập).`,
};

type ExtraAct = {
  moduleOrder: number;
  order: number;
  title: string;
  type: ActivityType;
  category: ActivityCategory;
  required: boolean;
  estimatedMinutes: number;
  instructions: string;
  config: unknown;
};

const EXTRA_ACTIVITIES: ExtraAct[] = [
  {
    moduleOrder: 1,
    order: 5,
    title: "Thẻ ghi nhớ: 4 câu hỏi nền tảng & nguyên tắc khóa học",
    type: "FLASHCARDS",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Lật thẻ để ghi nhớ 4 câu hỏi khởi đầu kế hoạch chi tiêu và quy tắc riêng tư trước khi sang Module 2.",
    config: {
      cards: [
        { id: "m1c1", front: "Câu hỏi nền tảng #1", back: "Nguồn lực nào có trong giai đoạn này? (Phân biệt khoản chắc chắn và khoản phụ thuộc điều kiện.)" },
        { id: "m1c2", front: "Câu hỏi nền tảng #2", back: "Khoản nào cần ưu tiên trước? (Gắn với học tập, sinh hoạt cơ bản và nghĩa vụ có hạn.)" },
        { id: "m1c3", front: "Câu hỏi nền tảng #3", back: "Mục tiêu nào muốn dành nguồn lực? (Gắn phân bổ với mục đích cụ thể, không áp tỷ lệ cứng.)" },
        { id: "m1c4", front: "Câu hỏi nền tảng #4", back: "Sẽ xem lại kế hoạch ra sao khi hoàn cảnh thay đổi? (Dùng câu hỏi mô tả để điều chỉnh.)" },
        { id: "m1c5", front: "3 thành phần của mục tiêu học tập tốt", back: "Hành động quan sát được + Sản phẩm cụ thể + Bối cảnh áp dụng." },
      ],
    },
  },
  {
    moduleOrder: 1,
    order: 6,
    title: "Trò chơi ghép cặp: Mục tiêu cụ thể & Quy tắc lớp học",
    type: "MATCHING",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Ghép mỗi tình huống học tập ở Module 1 với nguyên tắc phù hợp.",
    config: {
      pairs: [
        { id: "m1p1", left: "“Sau khóa học, tôi lập được ngân sách tháng cho tình huống giả định”", right: "Mục tiêu học tập cụ thể, có sản phẩm kiểm tra được" },
        { id: "m1p2", left: "“Tôi muốn biết thêm về quản lý tiền”", right: "Mục tiêu còn chung chung, cần bổ sung hành động & sản phẩm" },
        { id: "m1p3", left: "Đính kèm sao kê ngân hàng thật lên bài nộp", right: "Vi phạm quy tắc riêng tư — chỉ nên dùng dữ liệu giả định" },
        { id: "m1p4", left: "Đặt câu hỏi làm rõ khi góp ý mục tiêu của bạn học", right: "Tương tác tôn trọng, hỗ trợ đồng đẳng đúng chuẩn" },
      ],
    },
  },
  {
    moduleOrder: 2,
    order: 6,
    title: "Quiz tình huống: Phân loại khoản chi & yếu tố ảnh hưởng",
    type: "QUIZ",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 8,
    instructions: "Kiểm tra nhanh khả năng phân loại khoản chi theo mục đích, thời gian và nhận diện yếu tố bối cảnh.",
    config: {
      timeLimitSec: 30,
      speedBonus: true,
      shuffle: true,
      passPercent: 0,
      questions: [
        {
          id: "m2q1",
          type: "single",
          prompt: "Cùng một khoản chi “mua máy tính xách tay” có thể được phân loại khác nhau vì sao?",
          options: [
            "Tùy bối cảnh học tập bắt buộc hay nhu cầu nâng cấp trải nghiệm, và lựa chọn mẫu mã linh hoạt",
            "Vì máy tính luôn là mong muốn đối với mọi sinh viên",
            "Vì giá tiền luôn cố định",
            "Vì không liên quan đến học tập",
          ],
          correct: [0],
          explanation: "Ranh giới giữa nhu cầu và mong muốn phụ thuộc vào mục đích và bối cảnh cụ thể.",
        },
        {
          id: "m2q2",
          type: "single",
          prompt: "Khoản “tiền thuê trọ hằng tháng” thuộc nhóm nào theo trục thời gian?",
          options: ["Khoản tương đối cố định", "Khoản phát sinh", "Khoản biến đổi hằng ngày", "Khoản thu"],
          correct: [0],
          explanation: "Tiền thuê chỗ ở lặp lại đều đặn theo tháng và khó thay đổi ngay trong ngắn hạn.",
        },
        {
          id: "m2q3",
          type: "single",
          prompt: "Khi chưa đủ dữ kiện về hoàn cảnh của nhân vật, cách xử lý phù hợp nhất là gì?",
          options: [
            "Ghi nhận thông tin cần biết thêm thay vì vội kết luận nên cắt hay giữ khoản chi",
            "Mặc định yêu cầu cắt giảm khoản chi đó ngay",
            "Gắn nhãn khoản chi là xấu",
            "Bỏ qua không phân loại",
          ],
          correct: [0],
          explanation: "Phân tích chi tiêu dựa trên dữ kiện; khi thiếu thông tin cần nêu rõ điều chưa biết.",
        },
        {
          id: "m2q4",
          type: "single",
          prompt: "Mục đích của việc quan sát yếu tố cảm xúc, quảng cáo, áp lực nhóm khi chi tiêu là gì?",
          options: [
            "Hiểu rõ lựa chọn của bản thân và xem xét phương án thay thế, không nhằm tự trách",
            "Để tự phê bình bản thân thiếu kỷ luật",
            "Để so sánh với bạn cùng phòng",
            "Để cắt bỏ mọi cuộc gặp gỡ bạn bè",
          ],
          correct: [0],
          explanation: "Khóa học hướng tới góc nhìn mô tả, không phán xét, giúp mở rộng phương án lựa chọn.",
        },
      ],
    },
  },
  {
    moduleOrder: 3,
    order: 4,
    title: "Trò chơi ghép cặp: Giao dịch mẫu & Nhóm chi tiêu nhất quán",
    type: "MATCHING",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Luyện tập gom các giao dịch cụ thể vào tên nhóm nhất quán.",
    config: {
      pairs: [
        { id: "m3p1", left: "Vé xe buýt, gửi xe, đi lại trong ngày", right: "Nhóm Đi lại (khoản biến đổi)" },
        { id: "m3p2", left: "Mua tài liệu, in bài tập, sửa đồ dùng học tập", right: "Nhóm Học tập" },
        { id: "m3p3", left: "Gia đình hỗ trợ sinh hoạt, học bổng", right: "Nguồn thu (tách riêng với khoản chi)" },
        { id: "m3p4", left: "Mua thuốc thông thường khi cảm cúm", right: "Nhóm Sức khỏe (thường là khoản phát sinh)" },
      ],
    },
  },
  {
    moduleOrder: 3,
    order: 5,
    title: "Bảng cộng tác: Dòng dữ liệu nào hỗ trợ nhận xét của bạn?",
    type: "BOARD",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 8,
    instructions: "Chia sẻ 1 nhận xét có dẫn chứng từ bảng 18 giao dịch mẫu và góp ý cho bạn học bằng câu hỏi về bằng chứng dữ liệu.",
    config: {
      prompt: "Dán 1 quan sát rút ra từ 18 giao dịch mẫu (nhớ ghi rõ ngày/số liệu làm dẫn chứng).",
      columns: ["Nhóm xuất hiện thường xuyên", "Khoản phát sinh / khó dự đoán", "Thông tin cần theo dõi thêm"],
      allowAnonymous: true,
    },
  },
  {
    moduleOrder: 4,
    order: 5,
    title: "Thẻ ghi nhớ: Nguyên tắc lập & điều chỉnh ngân sách linh hoạt",
    type: "FLASHCARDS",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Ôn lại 5 nguyên tắc quan trọng trước khi hoàn thiện ngân sách 2 bước cho tình huống của An.",
    config: {
      cards: [
        { id: "m4c1", front: "Phép kiểm tra cơ bản của ngân sách", back: "Tổng nguồn tiền − Tổng phân bổ = Phần còn lại chưa phân bổ. Nếu âm nghĩa là kế hoạch chưa cân đối." },
        { id: "m4c2", front: "Khoản thu chưa chắc chắn", back: "Cần ghi rõ giả định để tránh lập kế hoạch chi tiêu cứng nhắc dựa trên số tiền chưa chắc có." },
        { id: "m4c3", front: "Tỷ lệ ngân sách cố định", back: "Không có một tỷ lệ áp dụng chung cho mọi sinh viên; cách phân bổ tùy thuộc hoàn cảnh và mục tiêu." },
        { id: "m4c4", front: "Khi có phát sinh đồng thời thu & chi", back: "Cập nhật cả phía nguồn tiền và phía khoản chi trước khi đề xuất phương án điều chỉnh." },
        { id: "m4c5", front: "4 lựa chọn điều chỉnh khoản chi", back: "Giữ nguyên, Giảm mức chi, Hoãn thời điểm hoặc Thay thế phương án — luôn nêu rõ tác động đi kèm." },
      ],
    },
  },
  {
    moduleOrder: 5,
    order: 6,
    title: "Trò chơi ghép cặp: Câu hỏi mô tả vs Câu hỏi phán xét",
    type: "MATCHING",
    category: "REVIEW",
    required: false,
    estimatedMinutes: 5,
    instructions: "Phân biệt cách đặt câu hỏi giúp học hỏi từ sai khác so với cách phán xét tiêu cực.",
    config: {
      pairs: [
        { id: "m5p1", left: "“Khoản chênh lệch đến từ sự kiện bất thường hay mẫu lặp lại?”", right: "Câu hỏi mô tả — giúp tìm nguyên nhân để điều chỉnh kỳ sau" },
        { id: "m5p2", left: "“Mình tiêu lệch kế hoạch nên kế hoạch thất bại hoàn toàn rồi”", right: "Cách nhìn phán xét — dễ gây bỏ cuộc thay vì học từ dữ liệu" },
        { id: "m5p3", left: "“Nếu lỡ quên ghi chép 1 tuần, tiếp tục lại từ tuần kế tiếp”", right: "Nguyên tắc duy trì vừa sức, bền vững" },
        { id: "m5p4", left: "“Khi gặp khó khăn thiết yếu, liên hệ cố vấn học tập / hỗ trợ sinh viên”", right: "Tìm đúng kênh hỗ trợ chính thức của Trường Đại học Giáo dục" },
      ],
    },
  },
];

async function main() {
  for (const [orderStr, content] of Object.entries(RICH_READINGS)) {
    const order = Number(orderStr);
    const mod = await prisma.module.findFirst({ where: { order } });
    if (!mod) continue;
    await prisma.module.update({
      where: { id: mod.id },
      data: { readingContent: content },
    });
    console.log(`Updated rich multi-part reading for Module ${order}`);
  }

  for (const act of EXTRA_ACTIVITIES) {
    const mod = await prisma.module.findFirst({ where: { order: act.moduleOrder } });
    if (!mod) continue;
    const exists = await prisma.activity.findFirst({ where: { moduleId: mod.id, title: act.title } });
    if (exists) continue;
    await prisma.activity.create({
      data: {
        moduleId: mod.id,
        order: act.order,
        title: act.title,
        type: act.type,
        category: act.category,
        required: act.required,
        estimatedMinutes: act.estimatedMinutes,
        instructions: act.instructions,
        config: act.config as Prisma.InputJsonValue,
        isPublished: true,
      },
    });
    console.log(`Added activity to Module ${act.moduleOrder}: ${act.title}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
