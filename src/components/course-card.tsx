import Link from "next/link";
import { Clock, Layers } from "lucide-react";
import { SITE_IMAGES } from "@/lib/media";
import { Card } from "@/components/ui";
import { ProgressBar } from "@/components/status";

export function CourseCard({
  course,
  moduleCount,
  href,
  percent,
  footer,
}: {
  course: { title: string; subtitle?: string | null; description: string; coverColor: string; estimatedDuration: string };
  moduleCount: number;
  href: string;
  percent?: number;
  footer?: React.ReactNode;
}) {
  return (
    <Card className="card-interactive flex flex-col overflow-hidden">
      <Link href={href} className="relative block h-36 overflow-hidden bg-slate-900">
        <img src={SITE_IMAGES.courseCover} alt={course.title} className="h-full w-full object-cover transition duration-300 hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <p className="text-[11px] uppercase tracking-wider text-teal-200">{course.subtitle ?? "Khóa học"}</p>
          <h3 className="mt-0.5 line-clamp-2 font-semibold leading-snug">{course.title}</h3>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-3 text-sm text-slate-600">{course.description}</p>
        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" aria-hidden /> {moduleCount} module
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {course.estimatedDuration}
          </span>
        </div>
        {typeof percent === "number" && <ProgressBar className="mt-4" percent={percent} />}
        {footer && <div className="mt-4">{footer}</div>}
      </div>
    </Card>
  );
}
