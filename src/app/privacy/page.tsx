import { Card, CardBody } from "@/components/ui";

export const metadata = { title: "Chính sách riêng tư" };

export default function PrivacyPage() {
  return (
    <Card className="mx-auto max-w-3xl">
      <CardBody className="prose-lms">
        <h1 className="text-2xl font-bold text-slate-900">Chính sách riêng tư & nguyên tắc dữ liệu giả định</h1>
        <h2>1. Dữ liệu chúng tôi lưu</h2>
        <ul>
          <li>Tài khoản: tên hiển thị, email, mật khẩu đã băm (không ai xem được mật khẩu gốc), vai trò.</li>
          <li>Dữ liệu học tập: bài nộp, câu trả lời khảo sát, kết quả ôn tập, bài đăng thảo luận/bảng cộng tác, phản hồi của giảng viên, tiến độ.</li>
        </ul>
        <h2>2. Dữ liệu chúng tôi KHÔNG thu thập</h2>
        <ul>
          <li>Tên ngân hàng, số tài khoản, số thẻ, mật khẩu ngân hàng, mã giao dịch, sao kê hoặc hóa đơn.</li>
          <li>Thu nhập, số dư hay giao dịch thật — mọi bài tập có thể hoàn thành bằng dữ liệu giả định.</li>
        </ul>
        <h2>3. Ai xem được dữ liệu của bạn</h2>
        <ul>
          <li>Bài nộp và câu trả lời khảo sát: chỉ bạn và giảng viên phụ trách khóa học.</li>
          <li>Bảng cộng tác, đám mây từ, thảo luận: bạn học trong khóa; bạn có thể chọn ẩn danh với bạn học.</li>
          <li>Không có bảng xếp hạng chi tiêu hoặc so sánh người học.</li>
        </ul>
        <h2>4. Thời gian lưu và yêu cầu xóa</h2>
        <p>Dữ liệu chỉ phục vụ việc dạy học và được xóa sau khi kết thúc đợt thử nghiệm. Bạn có thể gửi yêu cầu xóa tài khoản và dữ liệu tại trang Tài khoản.</p>
        <h2>5. Phạm vi</h2>
        <p>Nền tảng phục vụ giáo dục kỹ năng; không tư vấn tài chính cá nhân, không khuyến nghị đầu tư, vay mượn hay sản phẩm tài chính.</p>
        <p>Nếu gặp khó khăn ảnh hưởng đến nhu cầu thiết yếu, hãy liên hệ cố vấn học tập hoặc kênh hỗ trợ sinh viên chính thức của trường.</p>
      </CardBody>
    </Card>
  );
}
