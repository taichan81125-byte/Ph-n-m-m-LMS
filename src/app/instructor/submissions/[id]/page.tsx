import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireStaff } from "@/lib/permissions";
import type { Rubric } from "@/lib/activity-schemas";
import { Card, CardBody, SectionTitle } from "@/components/ui";
import { SubmissionStatusBadge } from "@/components/status";
import { FeedbackHistory, SubmissionContentView } from "@/components/submission-viewer";
import { formatDateTime } from "@/lib/utils";
import { GradingPanel } from "./grading-panel";

export const dynamic = "force-dynamic";

export default async function InstructorSubmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireStaff();
  const sub = await prisma.submission.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      activity: { include: { module: { include: { course: true } } } },
      feedback: { orderBy: { createdAt: "desc" }, include: { reviewer: { select: { name: true } } } },
      revisions: { orderBy: { createdAt: "desc" }, select: { id: true, createdAt: true } },
      attachments: { orderBy: { createdAt: "asc" }, select: { id: true, fileName: true, sizeBytes: true } },
    },
  });
  if (!sub || !canManageCourse(user, sub.activity.module.course)) notFound();

  const latest = sub.feedback[0];
  const rubric = (sub.activity.rubric as Rubric | null) ?? null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/instructor/submissions" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
        <ChevronLeft className="h-4 w-4" aria-hidden /> Danh sách bài nộp
      </Link>

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <SubmissionStatusBadge status={sub.status} />
              <span className="text-xs text-slate-500">Module {sub.activity.module.order}</span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">{sub.activity.title}</h1>
            <p className="text-sm text-slate-600">
              Sinh viên: <strong>{sub.user.name}</strong> ({sub.user.email}) · Nộp lúc {formatDateTime(sub.submittedAt)}
            </p>
          </div>
          <p className="text-xs text-slate-500">{sub.revisions.length} lần nộp</p>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <SectionTitle>Sản phẩm của sinh viên</SectionTitle>
          <SubmissionContentView type={sub.activity.type} config={sub.activity.config} response={sub.response} attachments={sub.attachments} />
        </CardBody>
      </Card>

      <GradingPanel
        submissionId={sub.id}
        rubric={rubric}
        maxScore={sub.activity.maxScore}
        initialRubric={(latest?.rubricResult as Record<string, number> | null) ?? null}
        initialScore={latest?.score ?? null}
        initialComment={latest?.comment ?? ""}
      />

      {sub.feedback.length > 0 && (
        <section>
          <SectionTitle>Lịch sử phản hồi ({sub.feedback.length})</SectionTitle>
          <FeedbackHistory feedback={sub.feedback} rubric={rubric} />
        </section>
      )}
    </div>
  );
}
