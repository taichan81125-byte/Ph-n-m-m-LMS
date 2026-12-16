# UEd Learn — Hệ thống LMS Khóa học Trực tuyến

Ứng dụng web LMS gọn nhẹ (một tổ chức – nhiều khóa học) phục vụ dạy và học kỹ năng cho sinh viên Trường Đại học Giáo dục, ĐHQGHN. Tích hợp sẵn khóa học mẫu **Quản lý chi tiêu cá nhân dành cho sinh viên** (5 module) cùng các hoạt động ôn tập tương tác (Quiz, Bảng cộng tác, Thẻ ghi nhớ, Trò chơi ghép cặp, Đám mây từ khóa, Thảo luận, Nhúng công cụ ngoài và nút Chia sẻ lên Google Classroom).

Xem đặc tả đầy đủ tại [docs/Ban-dac-ta-phan-mem-LMS-v2.md](docs/Ban-dac-ta-phan-mem-LMS-v2.md).

## Công nghệ sử dụng

- **Next.js 15 (App Router)** + React 19 + TypeScript
- **Tailwind CSS 4** + Lucide icons
- **PostgreSQL** + **Prisma ORM**
- **Auth.js (next-auth v5)** — Credentials + bcrypt + JWT session (`HttpOnly`)
- **Zod** — kiểm tra hợp lệ dữ liệu đầu vào client/server
- **Vitest** — kiểm thử đơn vị logic tính toán & cấu hình

## Hướng dẫn chạy cục bộ

1. Cài đặt gói phụ thuộc:
   ```bash
   npm install
   ```
2. Sao chép `.env.example` thành `.env` và điền `DATABASE_URL` PostgreSQL của bạn.
3. Chạy migration và nạp dữ liệu mẫu (5 module bài học + 4 tài khoản demo):
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Chạy ứng dụng:
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:3000`.

## Tài khoản thử nghiệm (Demo)

Mật khẩu chung cho môi trường trình diễn: `Demo@123` (mã lớp khóa mẫu: `CHITIEU`).

| Vai trò | Email | Mô tả |
|---|---|---|
| Quản trị viên | `admin@demo.ued.vn` | Quản lý toàn bộ khóa học, người dùng, yêu cầu xóa dữ liệu |
| Giảng viên | `giangvien@demo.ued.vn` | Tạo khóa học/module/hoạt động, chấm rubric, phản hồi |
| Học viên 1 | `sinhvien1@demo.ued.vn` | Đã chấm Module 1, đã nộp Module 2 chờ phản hồi |
| Học viên 2 | `sinhvien2@demo.ued.vn` | Có bản nháp ở Module 1 |

## Kiểm thử

```bash
npm run typecheck
npm test
npm run build
```
