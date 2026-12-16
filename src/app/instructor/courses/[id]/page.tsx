import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff } from "@/lib/permissions";
import { buttonClass } from "@/components/ui";
import { CourseEditor } from "./course-editor";
import { WordModuleWizard } from "./word-module-wizard";

export const dynamic = "force-dynamic";

export default async function InstructorCourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireStaff();
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      modules: { orderBy: { order: "asc" }, include: { _count: { select: { activities: true } } } },
      enrollments: { orderBy: { enrolledAt: "desc" }, include: { user: { select: { name: true, email: true } } } },
    },
  });
  if (!course || !canManageCourse(user, course)) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/instructor/courses" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
          <ChevronLeft className="h-4 w-4" aria-hidden /> Khóa học của tôi
        </Link>
        <Link href={`/learn/course/${course.slug}`} className={buttonClass("outline", "sm")}>
          Xem trước trang học
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
      <WordModuleWizard courseId={course.id} />
      <CourseEditor
        course={{
          ...course,
          objectives: (course.objectives as string[]) ?? [],
        }}
        modules={course.modules.map((m) => ({
          id: m.id,
          order: m.order,
          title: m.title,
          isPublished: m.isPublished,
          approvalStatus: m.approvalStatus,
          activityCount: m._count.activities,
        }))}
        enrollments={course.enrollments}
        canEditColor={user.role === "ADMIN"}
      />
    </div>
  );
}
