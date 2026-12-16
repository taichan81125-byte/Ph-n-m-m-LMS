import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { EmptyState } from "@/components/ui";
import { MeetingManager } from "./meeting-manager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Lịch học Google Meet" };

export default async function InstructorMeetingsPage() {
  const user = await requireStaff();
  const courseWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };

  const [courses, sessions] = await Promise.all([
    prisma.course.findMany({ where: courseWhere, orderBy: { createdAt: "asc" }, select: { id: true, title: true } }),
    prisma.liveSession.findMany({
      where: { course: courseWhere },
      orderBy: { startsAt: "asc" },
      include: { course: { select: { title: true } } },
    }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lịch học trực tuyến Google Meet</h1>
        <p className="text-sm text-slate-600">
          Lên lịch các buổi học/giải đáp qua Google Meet; hệ thống sẽ tự động gửi thông báo kèm giờ học và đường dẫn tham gia cho toàn bộ sinh viên trong lớp.
        </p>
      </div>
      {courses.length === 0 ? (
        <EmptyState title="Bạn chưa có khóa học nào để đặt lịch Google Meet." />
      ) : (
        <MeetingManager
          courses={courses}
          sessions={sessions.map((s) => ({
            id: s.id,
            title: s.title,
            description: s.description,
            meetUrl: s.meetUrl,
            startsAt: s.startsAt.toISOString(),
            durationMinutes: s.durationMinutes,
            courseTitle: s.course.title,
          }))}
        />
      )}
    </div>
  );
}
