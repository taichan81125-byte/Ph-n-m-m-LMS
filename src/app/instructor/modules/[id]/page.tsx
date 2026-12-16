import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff } from "@/lib/permissions";
import { buttonClass } from "@/components/ui";
import { ModuleEditor } from "./module-editor";

export const dynamic = "force-dynamic";

export default async function InstructorModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireStaff();
  const mod = await prisma.module.findUnique({
    where: { id },
    include: {
      course: true,
      activities: { orderBy: { order: "asc" } },
    },
  });
  if (!mod || !canManageCourse(user, mod.course)) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/instructor/courses/${mod.courseId}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
          <ChevronLeft className="h-4 w-4" aria-hidden /> {mod.course.title}
        </Link>
        <Link href={`/learn/course/${mod.course.slug}/module/${mod.order}`} className={buttonClass("outline", "sm")}>
          Xem trước module
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-slate-900">
        Module {String(mod.order).padStart(2, "0")}: {mod.title}
      </h1>
      <ModuleEditor
        mod={{
          ...mod,
          objectives: (mod.objectives as string[]) ?? [],
          completionCriteria: (mod.completionCriteria as string[]) ?? [],
        }}
        activities={mod.activities}
      />
    </div>
  );
}
