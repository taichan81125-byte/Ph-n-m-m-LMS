import { NextResponse } from "next/server";
import { getCurrentUser, getCourseAccess } from "@/lib/permissions";
import { prisma } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const activity = await prisma.activity.findUnique({ where: { id }, include: { module: { select: { courseId: true } } } });
  if (!activity || activity.type !== "BOARD") return NextResponse.json({ error: "Not found" }, { status: 404 });
  const access = await getCourseAccess(user, activity.module.courseId);
  if (!access) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const posts = await prisma.boardPost.findMany({
    where: { activityId: id, ...(access.manage ? {} : { isHidden: false }) },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true } },
      reactions: { select: { userId: true } },
    },
    take: 200,
  });

  return NextResponse.json({
    posts: posts.map((p) => ({
      id: p.id,
      column: p.column,
      body: p.body,
      color: p.color,
      isAnonymous: p.isAnonymous,
      isHidden: p.isHidden,
      createdAt: p.createdAt.toISOString(),
      isMine: p.authorId === user.id,
      authorName: p.isAnonymous ? (access.manage ? `Ẩn danh (${p.author.name})` : "Bạn học ẩn danh") : p.author.name,
      reactionCount: p.reactions.length,
      reacted: p.reactions.some((r) => r.userId === user.id),
    })),
  });
}
