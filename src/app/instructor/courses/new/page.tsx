import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { requireStaff } from "@/lib/permissions";
import { NewCourseForm } from "./new-course-form";

export const metadata = { title: "Tạo khóa học mới" };

export default async function NewCoursePage() {
  const user = await requireStaff();
  return (
    <div className="space-y-4">
      <Link href="/instructor/courses" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
        <ChevronLeft className="h-4 w-4" aria-hidden /> Khóa học của tôi
      </Link>
      <h1 className="text-2xl font-bold text-slate-900">Tạo khóa học mới</h1>
      <NewCourseForm canEditColor={user.role === "ADMIN"} />
    </div>
  );
}
