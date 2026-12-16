import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff } from "@/lib/permissions";
import type { QuizConfig } from "@/lib/activity-schemas";
import { buttonClass, Card, CardBody } from "@/components/ui";
import { ActivityEditor } from "./activity-editor";

export const dynamic = "force-dynamic";

export default async function InstructorActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireStaff();
  const act = await prisma.activity.findUnique({
    where: { id },
    include: { module: { include: { course: true } } },
  });
  if (!act || !canManageCourse(user, act.module.course)) notFound();

  let quizStats: { attempts: number; avgPct: number; hardestPrompt: string | null } | null = null;
  if (act.type === "QUIZ") {
    const attempts = await prisma.quizAttempt.findMany({ where: { activityId: act.id }, select: { correctCount: true, totalCount: true, answers: true } });
    if (attempts.length > 0) {
      const avgPct = Math.round(
        (attempts.reduce((s, a) => s + (a.totalCount ? a.correctCount / a.totalCount : 0), 0) / attempts.length) * 100,
      );
      const wrongByQ = new Map<string, number>();
      for (const a of attempts) {
        const list = (a.answers as Array<{ questionId: string; correct: boolean }>) ?? [];
        for (const item of list) {
          if (!item.correct) wrongByQ.set(item.questionId, (wrongByQ.get(item.questionId) ?? 0) + 1);
        }
      }
      const hardestId = [...wrongByQ.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const cfg = act.config as QuizConfig;
      const hardestPrompt = hardestId ? cfg.questions.find((q) => q.id === hardestId)?.prompt ?? null : null;
      quizStats = { attempts: attempts.length, avgPct, hardestPrompt };
    } else {
      quizStats = { attempts: 0, avgPct: 0, hardestPrompt: null };
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/instructor/modules/${act.moduleId}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
          <ChevronLeft className="h-4 w-4" aria-hidden /> Module {act.module.order}: {act.module.title}
        </Link>
        <Link href={`/learn/activity/${act.id}`} className={buttonClass("outline", "sm")}>
          Xem trước hoạt động
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-slate-900">{act.title}</h1>

      {quizStats && (
        <Card className="border-violet-200 bg-violet-50/40">
          <CardBody className="space-y-1 text-sm">
            <h2 className="font-semibold text-violet-950">Thống kê Quiz ôn tập</h2>
            <p>
              Số lượt làm: <strong>{quizStats.attempts}</strong> · Tỷ lệ đúng trung bình: <strong>{quizStats.avgPct}%</strong>
            </p>
            {quizStats.hardestPrompt && (
              <p className="text-xs text-slate-700">
                <strong>Câu sai nhiều nhất:</strong> {quizStats.hardestPrompt}
              </p>
            )}
          </CardBody>
        </Card>
      )}

      <ActivityEditor
        activity={{
          ...act,
          dueAt: act.dueAt ? act.dueAt.toISOString() : null,
        }}
      />
    </div>
  );
}
