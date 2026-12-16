import { NextResponse } from "next/server";
import path from "node:path";
import fs from "node:fs/promises";
import { prisma } from "@/lib/db";
import { canManageCourse, getCurrentUser } from "@/lib/permissions";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const att = await prisma.attachment.findUnique({
    where: { id },
    include: { submission: { include: { activity: { include: { module: { include: { course: true } } } } } } },
  });
  if (!att) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = att.submission.userId === user.id;
  const isCourseStaff = canManageCourse(user, att.submission.activity.module.course);
  if (!isOwner && !isCourseStaff) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const encodedName = encodeURIComponent(att.fileName);
  const headers = {
    "Content-Type": att.mimeType || "application/octet-stream",
    "Content-Disposition": `attachment; filename*=UTF-8''${encodedName}`,
    "X-Content-Type-Options": "nosniff",
  };

  if (att.data) {
    return new NextResponse(Buffer.from(att.data), { status: 200, headers });
  }

  const root = path.resolve(process.cwd(), "uploads");
  const abs = path.resolve(root, att.storedPath);
  if (!abs.startsWith(root)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const data = await fs.readFile(abs);
    return new NextResponse(data, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Không tìm thấy tệp trên máy chủ." }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  const att = await prisma.attachment.findUnique({
    where: { id },
    include: { submission: true },
  });
  if (!att || att.submission.userId !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (att.submission.status === "SUBMITTED" || att.submission.status === "GRADED") {
    return NextResponse.json({ error: "Không thể xóa tệp khi bài đã nộp hoặc đã chấm." }, { status: 400 });
  }

  const root = path.resolve(process.cwd(), "uploads");
  const abs = path.resolve(root, att.storedPath);
  if (abs.startsWith(root)) {
    await fs.unlink(abs).catch(() => {});
  }
  await prisma.attachment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
