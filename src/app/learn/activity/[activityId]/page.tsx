import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireCourseAccess, requireUser } from "@/lib/permissions";
import {
  ACTIVITY_TYPE_LABELS,
  type AssignmentConfig,
  type AssignmentResponse,
  type BoardConfig,
  type BudgetConfig,
  type BudgetResponse,
  type ClassificationConfig,
  type ClassificationResponse,
  type DiscussionConfig,
  type EmbedConfig,
  type FlashcardsConfig,
  type LedgerConfig,
  type LedgerResponse,
  type MatchingConfig,
  type QuizConfig,
  type ReflectionConfig,
  type ReflectionResponse,
  type Rubric,
  type ShortAnswerConfig,
  type ShortAnswerResponse,
  type SurveyConfig,
  type SurveyResponse,
  type WordcloudConfig,
} from "@/lib/activity-schemas";
import { Badge, buttonClass, Card, CardBody } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
import { Markdown } from "@/components/markdown";
import { RubricMatrixPreview } from "@/components/rubric-matrix-view";
import { SurveyActivity } from "@/components/activities/survey-activity";
import { ClassificationActivity } from "@/components/activities/classification-activity";
import { LedgerActivity } from "@/components/activities/ledger-activity";
import { BudgetActivity } from "@/components/activities/budget-activity";
import { ReflectionActivity } from "@/components/activities/reflection-activity";
import { ShortAnswerActivity } from "@/components/activities/short-answer-activity";
import { AssignmentActivity } from "@/components/activities/assignment-activity";
import { QuizGame } from "@/components/activities/quiz-game";
import { FlashcardsActivity } from "@/components/activities/flashcards-activity";
import { MatchingGame } from "@/components/activities/matching-game";
import { BoardActivity, type BoardPostItem } from "@/components/activities/board-activity";
import { WordCloudActivity } from "@/components/activities/wordcloud-activity";
import { EmbedActivity } from "@/components/activities/embed-activity";
import { ModuleDiscussion, type DiscussionItem } from "@/app/learn/course/[slug]/module/[order]/module-discussion";

export const dynamic = "force-dynamic";

export default async function ActivityPage({ params }: { params: Promise<{ activityId: string }> }) {
  const { activityId } = await params;
  const user = await requireUser();
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: { module: { include: { course: true } } },
  });
  if (!activity) notFound();
  const access = await requireCourseAccess(user, activity.module.courseId);
  if (!access.manage && (!activity.isPublished || !activity.module.isPublished)) notFound();

  const sub = await prisma.submission.findUnique({
    where: { activityId_userId: { activityId, userId: user.id } },
    include: {
      feedback: { orderBy: { createdAt: "desc" }, take: 1 },
      attachments: { orderBy: { createdAt: "asc" } },
    },
  });

  const canWithdraw = !activity.dueAt || new Date() <= activity.dueAt;
  const latestFeedbackComment = sub?.feedback[0]?.comment ?? null;
  const rubric = (activity.rubric as Rubric | null) ?? null;
  const mod = activity.module;
  const course = mod.course;

  // Dữ liệu bổ trợ theo từng loại hoạt động
  let baselineRatings: Record<string, number> | null = null;
  if (activity.type === "SURVEY") {
    const cfg = activity.config as SurveyConfig;
    let compareId = cfg.compareWithActivityId;
    if (!compareId && cfg.compareWithTitle) {
      const target = await prisma.activity.findFirst({
        where: { module: { courseId: course.id }, title: cfg.compareWithTitle, type: "SURVEY" },
        select: { id: true },
      });
      compareId = target?.id;
    }
    if (compareId) {
      const pre = await prisma.submission.findUnique({
        where: { activityId_userId: { activityId: compareId, userId: user.id } },
        select: { response: true },
      });
      baselineRatings = ((pre?.response as SurveyResponse | null)?.ratings ?? null);
    }
  }

  let module1Goal: string | null = null;
  let portfolioStatus: Array<{ label: string; done: boolean }> | undefined;
  if (activity.type === "REFLECTION") {
    const cfg = activity.config as ReflectionConfig;
    const m1Survey = await prisma.activity.findFirst({
      where: { module: { courseId: course.id, order: 1 }, type: "SURVEY" },
      select: { id: true },
    });
    if (m1Survey) {
      const m1Sub = await prisma.submission.findUnique({
        where: { activityId_userId: { activityId: m1Survey.id, userId: user.id } },
        select: { response: true },
      });
      module1Goal = (m1Sub?.response as SurveyResponse | null)?.goal ?? null;
    }
    const portfolioSection = cfg.sections.find((s) => s.type === "portfolio");
    if (portfolioSection) {
      const courseActs = await prisma.activity.findMany({
        where: { module: { courseId: course.id, order: { in: [2, 3, 4] } }, category: "CORE", isPublished: true },
        orderBy: [{ module: { order: "asc" } }, { order: "asc" }],
        select: { id: true, title: true, module: { select: { order: true } } },
      });
      const doneSubs = await prisma.submission.findMany({
        where: { userId: user.id, activityId: { in: courseActs.map((a) => a.id) }, status: { in: ["SUBMITTED", "GRADED"] } },
        select: { activityId: true },
      });
      const doneSet = new Set(doneSubs.map((s) => s.activityId));
      portfolioStatus = courseActs.map((a) => ({
        label: `Module ${a.module.order}: ${a.title}`,
        done: doneSet.has(a.id),
      }));
    }
  }

  let quizStats: { bestScore: number | null; attemptCount: number } = { bestScore: null, attemptCount: 0 };
  if (activity.type === "QUIZ") {
    const agg = await prisma.quizAttempt.aggregate({
      where: { activityId, userId: user.id },
      _max: { score: true },
      _count: { id: true },
    });
    quizStats = { bestScore: agg._max.score ?? null, attemptCount: agg._count.id };
  }

  let boardPosts: BoardPostItem[] = [];
  if (activity.type === "BOARD") {
    const rows = await prisma.boardPost.findMany({
      where: { activityId, ...(access.manage ? {} : { isHidden: false }) },
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, name: true } }, reactions: { select: { userId: true } } },
      take: 200,
    });
    boardPosts = rows.map((p) => ({
      id: p.id,
      column: p.column,
      body: p.body,
      color: p.color,
      isAnonymous: p.isAnonymous,
      isHidden: p.isHidden,
      createdAt: p.createdAt.toISOString(),
      isMine: p.authorId === user.id,
      authorName: p.isAnonymous ? (access.manage ? `Ẩn danh (${p.author.name})` : "Bạn học ẩn danh") : p.author.name,
      reactionCount: p.reactions.length,
      reacted: p.reactions.some((r) => r.userId === user.id),
    }));
  }

  let wordData: { words: Array<{ text: string; count: number }>; mineCount: number; entries: Array<{ id: string; text: string; isHidden: boolean }> } = {
    words: [],
    mineCount: 0,
    entries: [],
  };
  if (activity.type === "WORDCLOUD") {
    const rows = await prisma.wordEntry.findMany({
      where: { activityId, ...(access.manage ? {} : { isHidden: false }) },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    const freq = new Map<string, number>();
    for (const r of rows) {
      if (!r.isHidden) freq.set(r.text, (freq.get(r.text) ?? 0) + 1);
    }
    wordData = {
      words: [...freq.entries()].map(([text, count]) => ({ text, count })).sort((a, b) => b.count - a.count),
      mineCount: rows.filter((r) => r.userId === user.id).length,
      entries: access.manage ? rows.map((r) => ({ id: r.id, text: r.text, isHidden: r.isHidden })) : [],
    };
  }

  let discPosts: DiscussionItem[] = [];
  if (activity.type === "DISCUSSION") {
    const raw = await prisma.discussionPost.findMany({
      where: { moduleId: mod.id, parentId: null, ...(access.manage ? {} : { isHidden: false }) },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true, role: true } },
        replies: {
          where: access.manage ? {} : { isHidden: false },
          orderBy: { createdAt: "asc" },
          include: { author: { select: { name: true, role: true } } },
        },
      },
      take: 50,
    });
    const fmt = (name: string, anon: boolean) => (!anon ? name : access.manage ? `Ẩn danh (${name})` : "Bạn học ẩn danh");
    discPosts = raw.map((p) => ({
      id: p.id,
      body: p.body,
      isAnonymous: p.isAnonymous,
      isHidden: p.isHidden,
      createdAt: p.createdAt.toISOString(),
      authorName: fmt(p.author.name, p.isAnonymous),
      authorRole: p.author.role,
      replies: p.replies.map((r) => ({
        id: r.id,
        body: r.body,
        isAnonymous: r.isAnonymous,
        isHidden: r.isHidden,
        createdAt: r.createdAt.toISOString(),
        authorName: fmt(r.author.name, r.isAnonymous),
        authorRole: r.author.role,
      })),
    }));
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={`/learn/course/${course.slug}/module/${mod.order}`} className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-brand-700">
          <ChevronLeft className="h-4 w-4" aria-hidden /> Module {mod.order}: {mod.title}
        </Link>
        {access.manage && (
          <Link href={`/instructor/activities/${activity.id}`} className={buttonClass("secondary", "sm")}>
            Sửa hoạt động
          </Link>
        )}
      </div>

      <Card>
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={activity.category === "REVIEW" ? "violet" : "brand"}>{ACTIVITY_TYPE_LABELS[activity.type]}</Badge>
            {activity.required ? <Badge tone="brand">Bắt buộc</Badge> : <Badge tone="slate">Tùy chọn / Ôn tập</Badge>}
            {activity.estimatedMinutes && <Badge tone="slate">{activity.estimatedMinutes} phút</Badge>}
            {activity.dueAt && (
              <Badge tone={new Date() > activity.dueAt ? "rose" : "amber"}>
                Hạn nộp: {formatDateTime(activity.dueAt)}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{activity.title}</h1>
          {activity.instructions && <Markdown>{activity.instructions}</Markdown>}
        </CardBody>
      </Card>

      {rubric && rubric.length > 0 && <RubricMatrixPreview rubric={rubric} />}

      {activity.type === "SURVEY" && (
        <SurveyActivity
          activityId={activity.id}
          config={activity.config as SurveyConfig}
          initialResponse={(sub?.response as SurveyResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
          baselineRatings={baselineRatings}
        />
      )}
      {activity.type === "CLASSIFICATION" && (
        <ClassificationActivity
          activityId={activity.id}
          config={activity.config as ClassificationConfig}
          initialResponse={(sub?.response as ClassificationResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
        />
      )}
      {activity.type === "LEDGER" && (
        <LedgerActivity
          activityId={activity.id}
          config={activity.config as LedgerConfig}
          initialResponse={(sub?.response as LedgerResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
        />
      )}
      {activity.type === "BUDGET" && (
        <BudgetActivity
          activityId={activity.id}
          config={activity.config as BudgetConfig}
          initialResponse={(sub?.response as BudgetResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
        />
      )}
      {activity.type === "REFLECTION" && (
        <ReflectionActivity
          activityId={activity.id}
          config={activity.config as ReflectionConfig}
          initialResponse={(sub?.response as ReflectionResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
          module1Goal={module1Goal}
          portfolioStatus={portfolioStatus}
        />
      )}
      {activity.type === "ASSIGNMENT" && (
        <AssignmentActivity
          activityId={activity.id}
          config={activity.config as AssignmentConfig}
          initialResponse={(sub?.response as AssignmentResponse | null) ?? null}
          initialAttachments={(sub?.attachments ?? []).map((a) => ({
            id: a.id,
            fileName: a.fileName,
            sizeBytes: a.sizeBytes,
            createdAt: a.createdAt.toISOString(),
          }))}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
        />
      )}
      {activity.type === "SHORT_ANSWER" && (
        <ShortAnswerActivity
          activityId={activity.id}
          config={activity.config as ShortAnswerConfig}
          initialResponse={(sub?.response as ShortAnswerResponse | null) ?? null}
          initialStatus={sub?.status ?? null}
          submissionId={sub?.id ?? null}
          canWithdraw={canWithdraw}
          readOnly={access.manage && !access.enrollment}
          latestFeedbackComment={latestFeedbackComment}
        />
      )}
      {activity.type === "QUIZ" && (
        <QuizGame activityId={activity.id} config={activity.config as QuizConfig} bestScore={quizStats.bestScore} attemptCount={quizStats.attemptCount} />
      )}
      {activity.type === "FLASHCARDS" && (
        <FlashcardsActivity activityId={activity.id} config={activity.config as FlashcardsConfig} initiallyDone={!!sub} />
      )}
      {activity.type === "MATCHING" && (
        <MatchingGame activityId={activity.id} config={activity.config as MatchingConfig} initiallyDone={!!sub} />
      )}
      {activity.type === "BOARD" && (
        <BoardActivity activityId={activity.id} config={activity.config as BoardConfig} initialPosts={boardPosts} canModerate={access.manage} />
      )}
      {activity.type === "WORDCLOUD" && (
        <WordCloudActivity
          activityId={activity.id}
          config={activity.config as WordcloudConfig}
          initialWords={wordData.words}
          initialMineCount={wordData.mineCount}
          initialEntries={wordData.entries}
          canModerate={access.manage}
        />
      )}
      {activity.type === "EMBED" && <EmbedActivity activityId={activity.id} config={activity.config as EmbedConfig} initiallyDone={!!sub} />}
      {activity.type === "DISCUSSION" && (
        <Card>
          <CardBody className="space-y-4">
            <p className="text-sm font-medium text-slate-800">{(activity.config as DiscussionConfig).prompt}</p>
            <ModuleDiscussion moduleId={mod.id} posts={discPosts} canModerate={access.manage} activityId={activity.id} />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
