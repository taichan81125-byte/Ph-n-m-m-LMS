import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser, getCourseAccess } from "@/lib/permissions";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTS = new Set([".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv", ".png", ".jpg", ".jpeg", ".zip"]);

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });

  const form = await req.formData();
  const activityId = String(form.get("activityId") ?? "");
  const file = form.get("file");

  if (!activityId || !(file instanceof File)) {
    return NextResponse.json({ error: "Thiếu tệp hoặc mã hoạt động." }, { status: 400 });
  }
  if (file.size === 0) return NextResponse.json({ error: "Tệp rỗng." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Dung lượng tệp tối đa 10 MB." }, { status: 400 });

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTS.has(ext)) {
    return NextResponse.json(
      { error: "Định dạng tệp không được hỗ trợ. Cho phép: PDF, Word, Excel, PowerPoint, CSV, PNG, JPG, ZIP." },
      { status: 400 },
    );
  }

  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { module: { select: { courseId: true, isPublished: true } } },
  });
  if (!activity) return NextResponse.json({ error: "Không tìm thấy bài tập." }, { status: 404 });
  const access = await getCourseAccess(user, activity.module.courseId);
  if (!access || (!access.manage && (!activity.isPublished || !activity.module.isPublished))) {
    return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  }

  const sub = await prisma.submission.upsert({
    where: { activityId_userId: { activityId, userId: user.id } },
    create: { activityId, userId: user.id, status: "DRAFT", response: {} },
    update: {},
    include: { _count: { select: { attachments: true } } },
  });

  if (sub.status === "SUBMITTED" || sub.status === "GRADED") {
    return NextResponse.json({ error: "Bài đã nộp hoặc đã chấm. Hãy rút bài về bản nháp trước khi tải thêm tệp." }, { status: 400 });
  }
  if (sub._count.attachments >= 5) {
    return NextResponse.json({ error: "Tối đa 5 tệp đính kèm cho mỗi bài nộp." }, { status: 400 });
  }

  const safeFileName = file.name.replace(/[^\p{L}\p{N}._\- ]/gu, "_").slice(0, 150) || `tep${ext}`;
  const storedName = `${crypto.randomUUID()}${ext}`;
  const relPath = path.join(sub.id, storedName);
  const bytes = Buffer.from(await file.arrayBuffer());

  if (!process.env.VERCEL) {
    try {
      const absDir = path.join(process.cwd(), "uploads", sub.id);
      const absPath = path.join(absDir, storedName);
      await fs.mkdir(absDir, { recursive: true });
      await fs.writeFile(absPath, bytes);
    } catch {
      // Môi trường cloud chỉ đọc hệ thống tệp: dữ liệu vẫn được lưu an toàn trong PostgreSQL
    }
  }

  const att = await prisma.attachment.create({
    data: {
      submissionId: sub.id,
      fileName: safeFileName,
      storedPath: relPath,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      data: bytes,
    },
  });

  return NextResponse.json({
    attachment: {
      id: att.id,
      fileName: att.fileName,
      sizeBytes: att.sizeBytes,
      createdAt: att.createdAt.toISOString(),
    },
  });
}
