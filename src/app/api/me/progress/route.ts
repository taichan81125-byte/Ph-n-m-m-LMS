import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getCourseProgress } from "@/lib/progress";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: user.id, status: { not: "WITHDRAWN" } },
    include: { course: { select: { id: true, slug: true, title: true } } },
  });
  const items = await Promise.all(
    enrollments.map(async (e) => {
      const p = await getCourseProgress(user.id, e.courseId);
      return { course: e.course, completed: p.completed, total: p.total, percent: p.percent };
    }),
  );
  return NextResponse.json({ progress: items });
}
