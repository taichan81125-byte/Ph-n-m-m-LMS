import Link from "next/link";
import { AlertTriangle, BarChart3, Sparkles, Trophy } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/lib/permissions";
import { Badge, Card, CardBody, EmptyState } from "@/components/ui";
import { GradebookExportButton } from "./gradebook-export-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Phân tích & Bảng điểm lớp học" };

export default async function InstructorAnalyticsPage() {
  const user = await requireStaff();
  const courseWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };

  const courses = await prisma.course.findMany({
    where: courseWhere,
    orderBy: { createdAt: "asc" },
    include: {
      modules: {
        where: { isPublished: true, approvalStatus: "APPROVED" },
        orderBy: { order: "asc" },
        select: { id: true, order: true, title: true },
      },
      enrollments: {
        where: { status: { not: "WITHDRAWN" } },
        include: {
          user: { select: { id: true, name: true, email: true } },
          progress: { select: { moduleId: true, status: true } },
        },
      },
    },
  });

  if (courses.length === 0) {
    return <EmptyState title="Bạn chưa có khóa học nào để phân tích." />;
  }

  const course = courses[0];
  const studentIds = course.enrollments.map((e) => e.user.id);
  const [submissions, quizAttempts] = await Promise.all([
    prisma.submission.findMany({
      where: { userId: { in: studentIds }, activity: { module: { courseId: course.id }, category: "CORE" } },
      include: {
        activity: { select: { maxScore: true, rubric: true } },
        feedback: { orderBy: { createdAt: "desc" }, take: 1, select: { score: true } },
      },
    }),
    prisma.quizAttempt.findMany({
      where: { activity: { module: { courseId: course.id } } },
      select: { correctCount: true, totalCount: true },
    }),
  ]);

  const rows = course.enrollments.map((enr) => {
    const completedModules = enr.progress.filter((p) => p.status === "COMPLETED").length;
    const mySubs = submissions.filter((s) => s.userId === enr.user.id);
    const graded = mySubs.filter((s) => s.status === "GRADED" && s.feedback[0]?.score != null);
    const returnedCount = mySubs.filter((s) => s.status === "RETURNED").length;
    const score10s = graded.map((s) => {
      const score = s.feedback[0]!.score!;
      const rubric = s.activity.rubric as Array<{ maxPoints: number }> | null;
      const max = rubric?.length ? rubric.reduce((a, r) => a + r.maxPoints, 0) : s.activity.maxScore ?? 10;
      return max > 0 ? (score / max) * 10 : score;
    });
    const avgScore10 = score10s.length ? (score10s.reduce((a, b) => a + b, 0) / score10s.length).toFixed(1) : "—";
    const needsSupport = completedModules === 0 || returnedCount > 0;
    return {
      userId: enr.user.id,
      name: enr.user.name,
      email: enr.user.email,
      completedModules,
      totalModules: course.modules.length,
      gradedCount: graded.length,
      returnedCount,
      avgScore10,
      needsSupport,
    };
  });

  const atRisk = rows.filter((r) => r.needsSupport);
  const avgQuizPct = quizAttempts.length
    ? Math.round((quizAttempts.reduce((s, q) => s + (q.totalCount ? q.correctCount / q.totalCount : 0), 0) / quizAttempts.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Phân tích lớp học & Bảng điểm</h1>
          <p className="text-sm text-slate-600">Khóa học: <strong>{course.title}</strong> ({rows.length} sinh viên)</p>
        </div>
        <GradebookExportButton courseTitle={course.title} rows={rows} />
      </div>

      {/* TRỢ LÝ AI NHẬN ĐỊNH LỚP HỌC */}
      <Card className="border-brand-200 bg-brand-50/35">
        <CardBody className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-950">
            <Sparkles className="h-5 w-5 text-brand-700" aria-hidden /> Trợ lý AI Phân tích & Đánh giá lớp học
          </h2>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-brand-100 bg-white p-3.5">
              <p className="font-semibold text-slate-800">Tiến độ hoàn thành</p>
              <p className="mt-1 text-slate-600">
                Trung bình mỗi sinh viên đã hoàn thành{" "}
                <strong>{rows.length ? (rows.reduce((a, r) => a + r.completedModules, 0) / rows.length).toFixed(1) : 0}</strong> / {course.modules.length} module.
              </p>
            </div>
            <div className="rounded-xl border border-brand-100 bg-white p-3.5">
              <p className="flex items-center gap-1 font-semibold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden /> Sinh viên cần hỗ trợ sớm
              </p>
              <p className="mt-1 text-slate-600">
                Có <strong>{atRisk.length} sinh viên</strong> chưa hoàn thành Module 1 hoặc đang có bài bị trả sửa. Gợi ý: tạo buổi giải đáp Google Meet hoặc nhắn nhắc nhở.
              </p>
            </div>
            <div className="rounded-xl border border-brand-100 bg-white p-3.5">
              <p className="flex items-center gap-1 font-semibold text-slate-800">
                <Trophy className="h-3.5 w-3.5 text-brand-700" aria-hidden /> Hiệu quả ôn tập Quiz
              </p>
              <p className="mt-1 text-slate-600">
                Tổng <strong>{quizAttempts.length} lượt</strong> làm Quiz ôn tập với tỷ lệ đúng trung bình <strong>{avgQuizPct}%</strong>.
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* BẢNG ĐIỂM TỔNG HỢP */}
      <Card className="overflow-hidden">
        <CardBody className="border-b border-slate-100 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-5 w-5 text-brand-700" aria-hidden /> Bảng điểm & Tiến độ từng sinh viên
          </h2>
        </CardBody>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs text-slate-600">
                <th className="border-b border-slate-200 px-4 py-3">Sinh viên</th>
                <th className="border-b border-slate-200 px-4 py-3 text-center">Tiến độ Module</th>
                <th className="border-b border-slate-200 px-4 py-3 text-center">Bài đã chấm</th>
                <th className="border-b border-slate-200 px-4 py-3 text-center">Điểm TB (thang 10)</th>
                <th className="border-b border-slate-200 px-4 py-3">Đánh giá tiến độ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((r) => (
                <tr key={r.userId} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.email}</p>
                  </td>
                  <td className="px-4 py-3 text-center font-medium">
                    {r.completedModules} / {r.totalModules}
                  </td>
                  <td className="px-4 py-3 text-center">{r.gradedCount}</td>
                  <td className="px-4 py-3 text-center font-bold text-brand-800">{r.avgScore10}</td>
                  <td className="px-4 py-3">
                    {r.completedModules >= r.totalModules && r.totalModules > 0 ? (
                      <Badge tone="emerald">Hoàn thành khóa</Badge>
                    ) : r.needsSupport ? (
                      <Badge tone="amber">Cần theo dõi</Badge>
                    ) : (
                      <Badge tone="sky">Đang tiến bộ tốt</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CardBody className="border-t border-slate-100 py-3 text-right text-xs">
          <Link href="/instructor/submissions" className="font-semibold text-brand-700 hover:underline">
            Đi tới danh sách chấm bài chi tiết →
          </Link>
        </CardBody>
      </Card>
    </div>
  );
}
