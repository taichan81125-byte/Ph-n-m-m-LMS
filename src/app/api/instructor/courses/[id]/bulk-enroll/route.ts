import { NextResponse } from "next/server";
import JSZip from "jszip";
import { prisma } from "@/lib/db";
import { canManageCourse, getCurrentUser } from "@/lib/permissions";

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  const buf = Buffer.from(await file.arrayBuffer());

  if (name.endsWith(".docx")) {
    const zip = await JSZip.loadAsync(buf);
    const entry = zip.file("word/document.xml");
    if (!entry) return "";
    const xml = await entry.async("string");
    return xml.replace(/<[^>]+>/g, " ");
  }

  if (name.endsWith(".xlsx")) {
    const zip = await JSZip.loadAsync(buf);
    const parts: string[] = [];
    const shared = zip.file("xl/sharedStrings.xml");
    if (shared) parts.push((await shared.async("string")).replace(/<[^>]+>/g, " "));
    for (const [k, v] of Object.entries(zip.files)) {
      if (k.startsWith("xl/worksheets/sheet") && k.endsWith(".xml")) {
        parts.push((await v.async("string")).replace(/<[^>]+>/g, " "));
      }
    }
    return parts.join(" ");
  }

  // CSV / TXT
  return buf.toString("utf8");
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  const { id: courseId } = await params;

  const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true, title: true, ownerId: true } });
  if (!course || !canManageCourse(user, course)) {
    return NextResponse.json({ error: "Bạn không có quyền quản lý khóa học này." }, { status: 403 });
  }

  const form = await req.formData();
  const rawList = String(form.get("emailsText") ?? "");
  const file = form.get("file");

  let combinedText = rawList;
  if (file instanceof File && file.size > 0) {
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Dung lượng tệp tối đa 10 MB." }, { status: 400 });
    }
    const lower = file.name.toLowerCase();
    if (![".xlsx", ".csv", ".txt", ".docx"].some((ext) => lower.endsWith(ext))) {
      return NextResponse.json({ error: "Chỉ hỗ trợ tệp Excel (.xlsx), Word (.docx), CSV (.csv) hoặc văn bản (.txt)." }, { status: 400 });
    }
    combinedText += "\n" + (await extractTextFromFile(file));
  }

  const found = [...new Set((combinedText.match(EMAIL_RE) ?? []).map((e) => e.toLowerCase()))].slice(0, 500);
  if (found.length === 0) {
    return NextResponse.json({ error: "Không tìm thấy địa chỉ email sinh viên hợp lệ nào trong danh sách/tệp." }, { status: 400 });
  }

  // Điều kiện ẩn: CHỈ thêm những sinh viên ĐÃ TỒN TẠI tài khoản hợp lệ (STUDENT & isActive)
  const existingUsers = await prisma.user.findMany({
    where: { email: { in: found } },
    select: { id: true, email: true, name: true, role: true, isActive: true },
  });
  const byEmail = new Map(existingUsers.map((u) => [u.email.toLowerCase(), u]));

  const added: Array<{ email: string; name: string }> = [];
  const alreadyEnrolled: Array<{ email: string; name: string }> = [];
  const missingAccounts: string[] = [];
  const invalidAccounts: Array<{ email: string; reason: string }> = [];

  for (const email of found) {
    const u = byEmail.get(email);
    if (!u) {
      missingAccounts.push(email);
      continue;
    }
    if (!u.isActive) {
      invalidAccounts.push({ email, reason: "Tài khoản đang bị khóa" });
      continue;
    }
    if (u.role !== "STUDENT") {
      invalidAccounts.push({ email, reason: "Không phải tài khoản sinh viên" });
      continue;
    }
    const enr = await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: u.id, courseId } } });
    if (enr && enr.status !== "WITHDRAWN") {
      alreadyEnrolled.push({ email: u.email, name: u.name });
      continue;
    }
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: u.id, courseId } },
      create: { userId: u.id, courseId, status: "ACTIVE" },
      update: { status: "ACTIVE" },
    });
    added.push({ email: u.email, name: u.name });
  }

  // Gửi thông báo lại cho chính giảng viên nếu có sinh viên chưa tồn tại tài khoản
  if (missingAccounts.length > 0 || invalidAccounts.length > 0) {
    const previewMissing = missingAccounts.slice(0, 6).join(", ") + (missingAccounts.length > 6 ? ` và ${missingAccounts.length - 6} email khác` : "");
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: `Kết quả thêm danh sách lớp (${course.title}): ${missingAccounts.length} email chưa có tài khoản`,
        body:
          missingAccounts.length > 0
            ? `Đã thêm ${added.length} sinh viên. Các email chưa tồn tại tài khoản trên hệ thống nên chưa thể ghi danh: ${previewMissing}.`
            : `Đã thêm ${added.length} sinh viên; có ${invalidAccounts.length} tài khoản không hợp lệ/đang bị khóa.`,
        link: `/instructor/courses/${courseId}`,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    totalScanned: found.length,
    added,
    alreadyEnrolled,
    missingAccounts,
    invalidAccounts,
  });
}
