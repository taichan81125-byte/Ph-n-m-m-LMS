import { NextResponse } from "next/server";
import { getCurrentUser, getCourseAccess } from "@/lib/permissions";
import { prisma } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const activity = await prisma.activity.findUnique({ where: { id }, include: { module: { select: { courseId: true } } } });
  if (!activity || activity.type !== "WORDCLOUD") return NextResponse.json({ error: "Not found" }, { status: 404 });
  const access = await getCourseAccess(user, activity.module.courseId);
  if (!access) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const entries = await prisma.wordEntry.findMany({
    where: { activityId: id, ...(access.manage ? {} : { isHidden: false }) },
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  const mineCount = entries.filter((e) => e.userId === user.id).length;
  const freq = new Map<string, number>();
  for (const e of entries) {
    if (e.isHidden) continue;
    freq.set(e.text, (freq.get(e.text) ?? 0) + 1);
  }
  const words = [...freq.entries()]
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({
    words,
    mineCount,
    entries: access.manage ? entries.map((e) => ({ id: e.id, text: e.text, isHidden: e.isHidden })) : [],
  });
}
