# Bản đặc tả phần mềm LMS khóa học trực tuyến — Phiên bản 4.0 (Hoàn thiện cuối cùng)

> Tài liệu này là bản sao đồng bộ 100% với bản đặc tả chính tại `d:\TDPL\Bản đặc tả phần mềm khóa học trực tuyến.md` và mã nguồn triển khai thực tế của nền tảng **UEd Learn** (Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội).

---

## 1. Thông tin dự án

| Hạng mục | Nội dung |
|---|---|
| Tên nền tảng | **UEd Learn** — Cổng học tập trực tuyến Trường Đại học Giáo dục |
| Đơn vị mục tiêu | **Trường Đại học Giáo dục – Đại học Quốc gia Hà Nội (UEd – VNU)** |
| Khóa học mẫu tích hợp sẵn | **Quản lý chi tiêu cá nhân dành cho sinh viên** (5 module hoàn chỉnh, 30+ hoạt động) |
| Phiên bản tài liệu | **4.0 (Hoàn thiện cuối cùng – đồng bộ 100% mã nguồn triển khai)** |
| Loại sản phẩm | Ứng dụng web LMS đa khóa học, kiến trúc full-stack responsive (di động, máy tính bảng, máy tính) |
| Bộ nhận diện thương hiệu | Logo khiên UEd tách nền trong suốt (`icon.png` + header/footer/marquee); hệ màu **Tím học thuật UEd (`#441f86` / `#5528a6`)** kết hợp **Xanh ngọc UEd (`#0f8a52`)**; bố cục trang chủ tràn viền (full-bleed) kèm ảnh thực tế sinh viên Trường Đại học Giáo dục và dải chuyển động 2 tầng mượt mà |
| Người dùng chính | Sinh viên Trường Đại học Giáo dục; Giảng viên; Quản trị viên hệ thống |
| Nguyên tắc phạm vi | Phục vụ dạy và học kỹ năng trực tuyến. Mọi tình huống thực hành đều sử dụng dữ liệu giả định an toàn; không tư vấn tài chính cá nhân, không khuyến nghị đầu tư/vay/mua sản phẩm tài chính, không áp tỷ lệ ngân sách cứng nhắc và không thu thập dữ liệu ngân hàng thật |

---

## 2. Tóm tắt sản phẩm & Hệ sinh thái học tập

**UEd Learn** là hệ thống quản lý học tập trực tuyến (**LMS một tổ chức – nhiều khóa học**) được xây dựng độc lập nhằm tích hợp trọn vẹn học liệu, bài tập thực hành, ôn tập tương tác, đánh giá theo Rubric phân tích và tổ chức lớp học trực tuyến Google Meet trong cùng một nền tảng thống nhất.

Hệ thống phân tách rõ ràng **3 không gian làm việc chuyên sâu theo vai trò**:
- **Không gian Sinh viên (`/learn`):** tham gia lớp bằng mã lớp hoặc được giảng viên thêm hàng loạt; học tuần tự theo điều kiện mở khóa module; đọc học liệu đa phần kèm câu hỏi kiểm tra nhanh (*Quick Check*); ghi chép trong **Sổ tay học tập cá nhân theo từng Module** (tự động lưu & xuất `.txt`); làm bài tập biểu mẫu và nộp tệp đính kèm có hạn nộp; xem trước **Rubric phân tích 4 mức** trước khi nộp bài; ôn tập tương tác đa dạng và tham gia lịch học Google Meet.
- **Không gian Quản lý Giảng dạy (`/instructor`):** tạo khóa học mới; **tải tệp Word (`.docx`) để AI tự phân tích tạo khung bài học & đề xuất hoạt động**; **thêm hàng loạt sinh viên từ file Excel (`.xlsx`), Word (`.docx`), CSV (`.csv`), `.txt` hoặc danh sách email** (có điều kiện ẩn kiểm tra tài khoản tồn tại và tự động gửi thông báo danh sách email chưa có tài khoản); giao bài tập nộp tệp có hạn nộp; tạo lịch học **Google Meet** (tự động gửi thông báo cho sinh viên); chấm bài bằng **Rubric phân tích 4 mức tương tác**; và theo dõi **Phân tích lớp học, Bảng điểm (Gradebook Matrix), cảnh báo sớm sinh viên & xuất bảng điểm Excel/CSV**. Mọi module mới giảng viên tạo sẽ chuyển sang trạng thái **Chờ quản trị duyệt** trước khi xuất bản.
- **Trung tâm Quản trị Hệ thống (`/admin`):** toàn quyền đo lường – đánh giá – phân tích toàn hệ thống (KPI, biểu đồ hoàn thành module, phân bố bài nộp, hiệu quả Quiz); **kiểm duyệt nội dung module**; **quản trị toàn bộ khóa học** (sao chép/nhân bản sâu cả khóa học + module + hoạt động sang mã lớp mới, chỉnh sửa, đổi màu bìa, xóa khóa học); chỉnh sửa cấu hình toàn trang web (`SiteSetting`); và quản lý toàn diện tài khoản người dùng (tạo, đổi vai trò, khóa/mở khóa, xóa).

### 2.1. Hệ sinh thái 14 loại hoạt động tích hợp sẵn

#### A. Nhóm hoạt động thực hành & tạo sản phẩm (`CORE`)
| Mã loại | Tên hiển thị | Vai trò sư phạm |
|---|---|---|
| `SURVEY` | Khảo sát tự đánh giá | Khảo sát thang 1–5 (đầu vào & cuối khóa, tự động so sánh đầu/cuối), 3 câu phản hồi ngắn, mục tiêu học tập, xác nhận quy tắc riêng tư |
| `CLASSIFICATION` | Bảng phân loại | Phân loại khoản chi theo 2 trục (mục đích & thời gian), lý do, phương án điều chỉnh, giải thích trường hợp phụ thuộc bối cảnh |
| `LEDGER` | Sổ theo dõi thu–chi | Phân nhóm 18 giao dịch mẫu, tự tổng hợp theo nhóm, tự kiểm tra phép tính (chỉ rõ ô sai & gợi ý kiểm tra), tải bản mẫu CSV trắng |
| `BUDGET` | Bảng ngân sách 2 bước | Lập ngân sách ban đầu → mở sự kiện phát sinh (giảm thu + chi phát sinh) → điều chỉnh cân đối; tự tính tổng & bộ đếm từ; chấm Rubric 4 mức (24 điểm) |
| `REFLECTION` | Phản tư & Kế hoạch | Checklist hồ sơ tự động từ Module 2–4, đánh giá lại mục tiêu Module 1 + bằng chứng, phản tư 150–200 từ, kế hoạch hành động 2 tuần |
| `ASSIGNMENT` | **Bài tập nộp tệp đính kèm** | Kéo-thả hoặc chọn tệp (PDF, Word, Excel, PowerPoint, CSV, PNG/JPG, ZIP ≤ 10 MB/tệp, tối đa 5 tệp), kèm ghi chú và **hạn nộp (`dueAt`)** |
| `SHORT_ANSWER` | Câu hỏi tự luận ngắn | Bộ câu hỏi kiểm tra hiểu biết cuối bài/cuối khóa |

#### B. Nhóm hoạt động ôn tập & tương tác (`REVIEW`)
| Mã loại | Tên hiển thị | Chức năng tích hợp sẵn trong UEd Learn |
|---|---|---|
| `QUIZ` | Quiz ôn tập | Trắc nghiệm một/nhiều đáp án, đúng/sai; đồng hồ đếm giờ tùy chọn, điểm thưởng tốc độ, giải thích ngay sau từng câu, lưu điểm cá nhân cao nhất |
| `BOARD` | Bảng cộng tác | Bảng ghi chú dán theo cột nhiều màu sắc, tùy chọn ẩn danh với bạn học, thả tim, tự làm mới 15 giây, giảng viên điều phối ẩn/hiện |
| `FLASHCARDS` | Thẻ ghi nhớ 3D | Thẻ ghi nhớ lật 3D (chuột hoặc phím Space/mũi tên), đánh dấu “Đã nhớ/Cần ôn”, chế độ chỉ ôn thẻ chưa nhớ, trộn thẻ |
| `MATCHING` | Trò chơi ghép cặp | Ghép cặp khái niệm – tình huống bằng chạm/nhấp và bàn phím (truy cập được trên mọi thiết bị), đếm thời gian, ký hiệu ✓/✗ |
| `WORDCLOUD` | Đám mây từ khóa | Tổng hợp từ khóa cả lớp theo thời gian thực dưới dạng đám mây ẩn danh theo tần suất, giới hạn số từ/người, giảng viên ẩn từ không phù hợp |
| `DISCUSSION` | Diễn đàn thảo luận | Thảo luận có trả lời 1 cấp, tùy chọn ẩn danh với bạn học, gắn trực tiếp trong từng module |
| `EMBED` | Học liệu nhúng an toàn | Nhúng iframe `https` chỉ từ danh sách tên miền cho phép (sandbox, `no-referrer`) |

### 2.2. Lộ trình khóa học mẫu tích hợp sẵn (5 Module – 30+ hoạt động)

| # | Tên Module | Thời lượng | Hoạt động thực hành (`CORE`) | Hoạt động ôn tập (`REVIEW`) |
|---|---|---|---|---|
| 1 | Bắt đầu khóa học: Chi tiêu của mình, lựa chọn của mình | 45–60 phút | Khảo sát đầu vào & mục tiêu (bắt buộc); Nộp tệp phiếu mục tiêu học tập (có hạn nộp) | Quiz quy tắc riêng tư & lộ trình; Thẻ ghi nhớ 4 câu hỏi nền tảng; Ghép cặp mục tiêu cụ thể; Đám mây từ khóa; Bảng cộng tác mục tiêu |
| 2 | Nhận diện nhu cầu và thói quen chi tiêu | 60–75 phút | Bảng phân loại 10 khoản chi của Minh + 2 giải thích bối cảnh + phản tư (bắt buộc) | Quiz tình huống phân loại; Thẻ ghi nhớ khái niệm; Ghép cặp khoản chi; Bảng cộng tác yếu tố ảnh hưởng; Thảo luận nhóm |
| 3 | Theo dõi và phân loại thu–chi | 60–90 phút | Sổ theo dõi 18 giao dịch mẫu, phân nhóm, kiểm tra phép tính (5.000 / 3.380 / 1.620) & 3 nhận xét (bắt buộc) | Quiz đọc dữ liệu & quan sát; Thẻ ghi nhớ trường dữ liệu; Ghép cặp nhóm chi tiêu; Bảng cộng tác dẫn chứng dữ liệu |
| 4 | Lập ngân sách và điều chỉnh kế hoạch | 90 phút | Ngân sách 2 bước của An (6.300 → 6.000 / 6.030 vượt 30) + Rubric 6×4=24đ (bắt buộc); Nộp tệp bảng ngân sách/minh chứng | Quiz logic ngân sách; Thẻ ghi nhớ nguyên tắc điều chỉnh; Ghép cặp tình huống phát sinh |
| 5 | Tổng kết: Duy trì kế hoạch và tự đánh giá | 45–60 phút | Khảo sát cuối khóa so sánh đầu/cuối; Hồ sơ học tập, phản tư 150–200 từ & kế hoạch 2 tuần; 5 câu hỏi kiểm tra cuối khóa (bắt buộc) | Quiz tổng kết toàn khóa; Ghép cặp câu hỏi mô tả vs phán xét; Bảng cộng tác kỹ năng học được |

---

## 3. Mục tiêu sản phẩm & Tiêu chí nghiệm thu

1. Đăng nhập và điều hướng tự động đúng không gian cho 3 vai trò: Sinh viên (`/learn`), Giảng viên (`/instructor`), Quản trị viên (`/admin`).
2. Sinh viên chỉ mở được Module `N` sau khi đọc hết các phần học liệu (vượt qua Quick Check) và nộp đủ hoạt động bắt buộc của Module `N − 1`; ghi chú học tập tự động lưu theo module và xuất được tệp `.txt`.
3. Giảng viên tải được `.docx` để AI phân tích tạo module + hoạt động đề xuất và gửi duyệt; thêm được nhiều sinh viên cùng lúc từ `.xlsx/.docx/.csv/.txt` (tự động lọc tài khoản chưa tồn tại và gửi thông báo lại cho giảng viên); giao bài tập nộp tệp có hạn nộp; tạo lịch Google Meet gửi thông báo tự động; chấm bài bằng Rubric 4 mức; xem phân tích lớp & xuất bảng điểm CSV/Excel.
4. Quản trị viên xem được bảng phân tích KPI/biểu đồ toàn hệ thống, duyệt/từ chối module, sao chép/chỉnh sửa/xóa mọi khóa học, chỉnh sửa cấu hình toàn trang web và quản lý/xóa tài khoản người dùng.
5. Phép tính mẫu Module 3 (`5.000 / 3.380 / 1.620`) và Module 4 (`6.300 / 5.530 / 770 → 6.000 / 6.030 / vượt 30`) chính xác 100% (`10/10` unit test Vitest).
6. Giao diện tràn viền hiện đại, không lỗi hiển thị trên di động (360–390 px), máy tính bảng và máy tính; kiểm tra kiểu TypeScript (`tsc --noEmit`) và build production (`next build`) đạt 0 lỗi.

---

## 4. Ma trận phân quyền 3 vai trò

| Chức năng | Khách | Sinh viên (`STUDENT`) | Giảng viên (`INSTRUCTOR`) | Quản trị viên (`ADMIN`) |
|---|:-:|:-:|:-:|:-:|
| Xem trang chủ, danh mục khóa học, ma trận thiết kế khóa học, chính sách riêng tư | ✔ | ✔ | ✔ | ✔ |
| Tự đăng ký tài khoản sinh viên (khi Admin bật) | ✔ | – | – | – |
| Tham gia khóa học bằng mã lớp (`CHITIEU`) | – | ✔ | – | – |
| Học module đã duyệt (mở khóa tuần tự), đọc đa phần + Quick Check, Sổ tay ghi chú, làm bài, nộp tệp, ôn tập, xem lịch Google Meet | – | ✔ | xem trước | xem trước |
| Tạo khóa học mới, sửa nội dung khóa (không sửa màu bìa) | – | – | ✔ (khóa phụ trách) | ✔ (mọi khóa + sửa màu bìa) |
| **Thêm hàng loạt sinh viên từ Excel/Word/CSV/Email** (kiểm tra tài khoản tồn tại & nhận thông báo tài khoản thiếu) | – | – | ✔ (khóa phụ trách) | ✔ |
| Tải tệp Word (`.docx`) → AI tạo module & đề xuất hoạt động | – | – | ✔ (gửi duyệt) | ✔ (xuất bản ngay) |
| Giao bài tập nộp tệp có hạn nộp (`dueAt`), chấm bài bằng **Rubric phân tích 4 mức**, trả bài sửa | – | – | ✔ (khóa phụ trách) | ✔ |
| **Phân tích lớp học AI, Ma trận Bảng điểm & Xuất bảng điểm Excel/CSV** (`/instructor/analytics`) | – | – | ✔ (khóa phụ trách) | ✔ |
| Tạo & xóa lịch học Google Meet (tự gửi thông báo sinh viên) | – | – | ✔ (khóa phụ trách) | ✔ |
| Quản lý ghi danh sinh viên, đổi mã lớp, điều phối thảo luận/bảng/đám mây từ | – | – | ✔ (khóa phụ trách) | ✔ |
| Xem Dashboard Đo lường, Đánh giá & Phân tích toàn hệ thống (`/admin`) | – | – | – | ✔ |
| Phê duyệt / Yêu cầu sửa Module do giảng viên gửi lên (`/admin/approvals`) | – | – | – | ✔ |
| **Quản lý toàn bộ khóa học: Nhân bản (Clone), Sửa, Xóa** (`/admin/courses`) | – | – | – | ✔ |
| Chỉnh sửa toàn bộ giao diện & cấu hình trang web (`/admin/settings`) | – | – | – | ✔ |
| Cấp tài khoản, đổi vai trò, khóa/mở khóa, **xóa tài khoản người dùng** (`/admin/users`) | – | – | – | ✔ |

---

## 5. Kiến trúc, CSDL & Route chính

- **Công nghệ:** Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS 4 + PostgreSQL 19 + Prisma ORM 6 + Auth.js v5 + Zod + `jszip` (đọc `.docx` & `.xlsx`) + Vitest.
- **18 bảng PostgreSQL:** `User`, `Course`, `Module`, `Activity`, `Enrollment`, `ModuleProgress`, `Submission`, `SubmissionRevision`, `Attachment`, `Feedback`, `QuizAttempt`, `BoardPost`, `BoardReaction`, `WordEntry`, `DiscussionPost`, `Notification`, `LiveSession`, `SiteSetting`, `DataRequest`.
- **Route chính:**
  - Công khai: `/`, `/courses`, `/courses/[slug]`, `/privacy`, `/login`
  - Sinh viên: `/learn`, `/learn/course/[slug]`, `/learn/course/[slug]/module/[order]`, `/learn/activity/[activityId]`, `/learn/submissions/[submissionId]`, `/learn/notifications`, `/learn/account`
  - Giảng viên: `/instructor`, `/instructor/courses`, `/instructor/courses/new`, `/instructor/courses/[id]`, `/instructor/modules/[id]`, `/instructor/activities/[id]`, `/instructor/assignments`, `/instructor/meetings`, `/instructor/analytics`, `/instructor/submissions`, `/instructor/submissions/[id]`
  - Quản trị viên: `/admin`, `/admin/courses`, `/admin/approvals`, `/admin/settings`, `/admin/users`
  - API: `/api/courses/[slug]`, `/api/me/progress`, `/api/activities/[id]/board`, `/api/activities/[id]/wordcloud`, `/api/submissions/upload`, `/api/attachments/[id]`, `/api/instructor/parse-docx`, `/api/instructor/courses/[id]/bulk-enroll`, `/api/auth/[...nextauth]`

---

## 6. Tài khoản trình diễn & Vận hành

- Khởi động bản production tối ưu: nháy đúp `chay-he-thong.bat` hoặc chạy `npm run build && npm run start`, truy cập `http://localhost:3000`.
- Mã lớp khóa học mẫu: **`CHITIEU`**. Mật khẩu chung cho tài khoản trình diễn: **`Demo@123`**.
  - `sinhvien1@demo.ued.vn` (`/learn`) · `sinhvien2@demo.ued.vn` (`/learn`) · `giangvien@demo.ued.vn` (`/instructor`) · `admin@demo.ued.vn` (`/admin`)
