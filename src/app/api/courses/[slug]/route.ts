import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await prisma.course.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      description: true,
      audience: true,
      estimatedDuration: true,
      status: true,
      modules: {
        where: { isPublished: true },
        orderBy: { order: "asc" },
        select: { id: true, order: true, title: true, summary: true, estimatedMinutes: true },
      },
    },
  });
  if (!course || course.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(course);
}
