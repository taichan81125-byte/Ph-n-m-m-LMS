import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, History } from "lucide-react";
import { prisma } from "@/lib/db";
import { canManageCourse, requireUser } from "@/lib/permissions";
import type { Rubric } from "@/lib/activity-schemas";
import { buttonClass, Card, CardBody, SectionTitle } from "@/components/ui";
import { SubmissionStatusBadge } from "@/components/status";
import { FeedbackHistory, SubmissionContentView } from "@/components/submission-viewer";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentSubmissionPage({ params }: { params: Promise<{ submissionId: string }> }) {
  const { submissionId } = await params;
  const user = await requireUser();
  const sub = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      activity: { include: { module: { include: { course: true } } } },
      feedback: { orderBy: { createdAt: "desc" }, include: { reviewer: { select: { name: true } } } },
      revisions: { orderBy: { createdAt: "desc" }, select: { id: true, createdAt: true } },
      attachments: { orderBy: { createdAt: "asc" }, select: { id: true, fileName: true, sizeBytes: true } },
    },
  });
  if (!sub) notFound();
  const isOwner = sub.userId === user.id;
  const isCourseStaff = canManageCourse(user, sub.activity.module.course);
  if (!isOwner && !isCourseStaff) notFound();

  const { activity } = sub;
  const mod = activity.module;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href={`/learn/course/${mod.course.slug}/module/${mod.order}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
        <ChevronLeft className="h-4 w-4" aria-hidden /> Module {mod.order}: {mod.title}
      </Link>

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <SubmissionStatusBadge status={sub.status} />
              <span className="text-xs text-slate-500">Cập nhật: {formatDateTime(sub.updatedAt)}</span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">{activity.title}</h1>
            {sub.submittedAt && <p className="text-xs text-slate-500">Nộp gần nhất: {formatDateTime(sub.submittedAt)}</p>}
          </div>
          {isOwner && (
            <Link href={`/learn/activity/${activity.id}`} className={buttonClass("primary", "sm")}>
              {sub.status === "RETURNED" ? "Chỉnh sửa & nộp lại" : "Mở hoạt động"}
            </Link>
          )}
        </CardBody>
      </Card>

      <section>
        <SectionTitle>Phản hồi của giảng viên</SectionTitle>
        <FeedbackHistory feedback={sub.feedback} rubric={(activity.rubric as Rubric | null) ?? null} />
      </section>

      <Card>
        <CardBody>
          <SectionTitle>Nội dung bài nộp</SectionTitle>
          <SubmissionContentView type={activity.type} config={activity.config} response={sub.response} attachments={sub.attachments} />
        </CardBody>
      </Card>

      {sub.revisions.length > 0 && (
        <Card>
          <CardBody>
            <SectionTitle icon={<History className="h-4 w-4 text-slate-500" aria-hidden />}>Lịch sử nộp bài ({sub.revisions.length} lần)</SectionTitle>
            <ul className="space-y-1 text-xs text-slate-600">
              {sub.revisions.map((rev, i) => (
                <li key={rev.id}>
                  Phiên bản #{sub.revisions.length - i} — {formatDateTime(rev.createdAt)}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
