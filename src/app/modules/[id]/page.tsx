import { notFound, redirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getVideoUrl } from "@/lib/r2";
import { SubmissionForm } from "@/components/SubmissionForm";
import { FeedbackForm } from "@/components/FeedbackForm";
import { SubmissionStatusBadge } from "@/components/SubmissionStatusBadge";
import { CommentThread } from "@/components/CommentThread";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canAccessStudio, canReviewSubmissions } from "@/lib/require-role";
import { displayName } from "@/lib/display-name";
import { ModuleHero } from "@/components/demo-course/ModuleHero";
import { PrototypeModuleFlow } from "@/components/demo-course/PrototypeModuleFlow";
import { HomeworkAssignmentSection } from "@/components/demo-course/HomeworkAssignment";
import { getDeck } from "@/content/academy/recall";
import { getWorkshop } from "@/content/academy/workshops";
import { COURSE_LIST } from "@/content/course-list";
import { getCourse } from "@/content/course-catalog";
import { DECISION_FIELD_LABELS } from "@/lib/decision-field-labels";
import { sumScores, totalMaxScore } from "@/lib/homework-scoring";

const PROSE =
  "prose prose-sm max-w-none prose-headings:font-semibold prose-h1:text-xl prose-h2:text-lg prose-h3:text-base";

export default async function ModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ review?: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    const review = (await searchParams).review === "1";
    redirect("/login?lesson=" + encodeURIComponent(id) + (review ? "&review=1" : ""));
  }

  const mod = await prisma.module.findUnique({
    where: { id },
    include: { cohort: { select: { course: true } } },
  });
  if (!mod) notFound();

  // Membership is checked against the module's own cohort, not "the latest
  // enrollment", so a participant of an older cohort can't open newer weeks.
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_cohortId: { userId: session.user.id, cohortId: mod.cohortId } },
  });
  if (!enrollment) notFound();

  const studio = canAccessStudio(session.user.role);
  const reviewAccess = canReviewSubmissions(session.user.role);

  if (!mod.isOpen) {
    return (
      <WorkspaceShell
        active="program"
        courseId={mod.cohortId}
        courseKey={mod.cohort.course}
        email={session.user.email ?? ""}
        canAccessStudio={studio}
        canReviewSubmissions={reviewAccess}
        breadcrumb={`Неделя ${mod.weekNumber}`}
      >
        <div className="mx-auto max-w-[820px]">
          <span className="text-sm text-graphite-muted">Неделя {mod.weekNumber}</span>
          <h1 className="mb-2 text-2xl font-semibold">{mod.title}</h1>
          <p className="text-graphite-muted">Эта неделя ещё не открыта — автор откроет её по расписанию потока.</p>
        </div>
      </WorkspaceShell>
    );
  }

  const [cohortWeeks, submission, feedbackForm, comments] = await Promise.all([
    prisma.module.findMany({
      where: { cohortId: mod.cohortId },
      orderBy: { weekNumber: "asc" },
      select: { id: true, weekNumber: true, isOpen: true },
    }),
    prisma.submission.findUnique({
      where: { moduleId_userId: { moduleId: id, userId: session.user.id } },
      include: {
        versions: { orderBy: { createdAt: "desc" } },
        feedback: {
          include: { author: { select: { name: true } } },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    prisma.feedbackForm.findUnique({
      where: { moduleId_level: { moduleId: id, level: enrollment.level } },
      include: { responses: { where: { userId: session.user.id } } },
    }),
    prisma.moduleComment.findMany({
      where: { moduleId: id },
      select: { id: true, content: true, createdAt: true, user: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const index = cohortWeeks.findIndex((w) => w.id === mod.id);
  const prevWeek = index > 0 ? cohortWeeks[index - 1] : null;
  const nextWeek = index >= 0 && index < cohortWeeks.length - 1 ? cohortWeeks[index + 1] : null;
  const nextOpenHref = nextWeek?.isOpen ? `/modules/${nextWeek.id}` : null;

  // Lesson flow, homework brief and rubric come from the cohort's course.
  const courseDef = getCourse(mod.cohort.course);
  const course = courseDef.getContent(mod.courseModuleNumber);
  const videoUrl = mod.videoKey ? await getVideoUrl(mod.videoKey) : null;
  const questions = (feedbackForm?.questions as string[] | undefined) ?? [];
  const initialAnswers = (feedbackForm?.responses[0]?.answers as Record<string, string> | undefined) ?? {};
  const latestVersion = submission?.versions[0];
  const olderVersions = submission?.versions.slice(1) ?? [];
  const initialBreakdown = latestVersion
    ? {
        content: latestVersion.content,
        task: latestVersion.task ?? undefined,
        approach: latestVersion.approach ?? undefined,
        rejectedAlternative: latestVersion.rejectedAlternative ?? undefined,
        verification: latestVersion.verification ?? undefined,
        riskOrLimit: latestVersion.riskOrLimit ?? undefined,
        revisitCondition: latestVersion.revisitCondition ?? undefined,
        conditionsResponse: latestVersion.conditionsResponse ?? undefined,
      }
    : {};
  const progress = await prisma.lessonProgress.findUnique({
    where: { enrollmentId_moduleId: { enrollmentId: enrollment.id, moduleId: id } },
    select: { step: true },
  });
  const flowLinks = {
    nextHref: nextOpenHref,
    nextLabel: nextWeek ? `К модулю ${nextWeek.weekNumber} →` : undefined,
    overviewHref: "/modules?course=" + mod.cohortId,
  };
  const hasAuthorNotes = mod.notesMd.trim().length > 0 || mod.assignmentMd.trim().length > 0;

  return (
    <WorkspaceShell
      active="program"
      courseId={mod.cohortId}
      courseKey={mod.cohort.course}
      email={session.user.email ?? ""}
      canAccessStudio={studio}
      canReviewSubmissions={reviewAccess}
      breadcrumb={`Неделя ${mod.weekNumber} · ${mod.title}`}
    >
      <div data-academy={COURSE_LIST[courseDef.key].art} className="flex min-w-0 flex-col gap-8">
        {course ? (
          <>
            <div className="overflow-hidden rounded-[28px]">
              <ModuleHero
                mode="workspace"
                courseKey={courseDef.key}
                number={course.summary.number}
                eyebrow={`Неделя ${mod.weekNumber} · ${course.summary.eyebrow}`}
                title={course.summary.title}
                dek={course.summary.dek}
                result={course.summary.result}
                guidedMinutes={course.summary.guidedMinutes}
                practiceMinutes={course.summary.practiceMinutes}
                overviewHref={flowLinks.overviewHref}
                overviewLabel={"← " + courseDef.title}
                prevHref={prevWeek?.isOpen ? `/modules/${prevWeek.id}` : null}
                nextHref={nextOpenHref}
              />
            </div>

            {videoUrl && <video controls className="w-full rounded-lg" src={videoUrl} />}

            <section aria-label="Урок" className="kg-anchor" id="lesson">
              <PrototypeModuleFlow
                key={enrollment.id + ":" + id}
                module={course.prototype}
                deck={getDeck(courseDef.key, course.summary.number)}
                experiment={getWorkshop(courseDef.key, course.summary.number)}
                workspace={flowLinks}
                progress={{ moduleId: id, enrollmentId: enrollment.id, step: progress?.step }}
              />
            </section>

            {course.homework && (
              <div className="overflow-hidden rounded-[28px]">
                <HomeworkAssignmentSection
                  assignment={course.homework}
                  scoring={courseDef.scoring}
                  passScore={courseDef.passScore}
                  scoringNote={courseDef.scoringNote}
                  tasksTitle={courseDef.tasksTitle}
                />
              </div>
            )}
          </>
        ) : (
          <div className="mx-auto w-full max-w-[820px]">
            <span className="text-sm text-graphite-muted">Неделя {mod.weekNumber}</span>
            <h1 className="text-2xl font-semibold">{mod.title}</h1>
            {videoUrl && <video controls className="mt-6 w-full rounded-lg" src={videoUrl} />}
          </div>
        )}

        <div className="mx-auto flex w-full max-w-[820px] flex-col gap-8">
          {hasAuthorNotes && (
            <section className="flex flex-col gap-4">
              {course && <h2 className="text-lg font-semibold">Заметки автора к неделе</h2>}
              {mod.notesMd.trim() && (
                <div className={PROSE}>
                  <ReactMarkdown>{mod.notesMd}</ReactMarkdown>
                </div>
              )}
              {mod.assignmentMd.trim() && (
                <div className={PROSE}>
                  {!course && <h2>Задание</h2>}
                  <ReactMarkdown>{mod.assignmentMd}</ReactMarkdown>
                </div>
              )}
            </section>
          )}

          <section
            id="review"
            className="flex scroll-mt-24 flex-col gap-5 rounded-[24px] border border-hairline bg-white p-4 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[24px] font-bold leading-tight tracking-tight">Сдача домашней работы</h2>
              {submission && <SubmissionStatusBadge status={submission.status} />}
            </div>
            <p className="text-sm text-graphite-muted">
              {course?.homework?.submissionHint ?? courseDef.submissionHint} Каждая отправка сохраняется отдельной
              версией. История работ и разборов останется здесь.
            </p>

            {submission && submission.feedback.length > 0 && (
              <div className="flex flex-col gap-3 rounded-lg border border-accent-change/30 bg-accent-change/[0.04] p-4 text-sm">
                <span className="font-medium">Разборы работы</span>
                {submission.feedback.map((f) => {
                  const scores = (f.scores as number[] | null) ?? null;
                  return (
                    <div key={f.id}>
                      <div className="text-xs text-graphite-muted">
                        {f.agentVersionId ? "ИИ-разбор" : displayName(f.author, "Автор")} ·{" "}
                        {f.createdAt.toLocaleString("ru-RU", { timeZone: "Asia/Tbilisi" })} (Тбилиси)
                      </div>
                      {f.content && <p className="whitespace-pre-wrap">{f.content}</p>}
                      {scores && (
                        <div className="mt-2 rounded border border-accent-change/20 bg-white/50 p-2 text-xs">
                          <div className="mb-1 font-medium text-graphite">
                            Балл: {sumScores(scores)} из {totalMaxScore(courseDef.scoring)}{" "}
                            <span className="text-graphite-muted">
                              (проходной — {courseDef.passScore}
                              {sumScores(scores) >= courseDef.passScore ? ", пройдено ✓" : ""})
                            </span>
                          </div>
                          <ul className="flex flex-col gap-0.5 text-graphite-muted">
                            {courseDef.scoring.map((c, i) => (
                              <li key={c.label}>
                                {c.label}: {scores[i]} / {c.points}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <SubmissionForm
              key={enrollment.id + ":" + mod.id}
              moduleId={mod.id}
              enrollmentId={enrollment.id}
              courseKey={courseDef.key}
              version={latestVersion?.id ?? ""}
              accepted={submission?.status === "ACCEPTED"}
              initial={initialBreakdown}
              conditionsChangedMd={mod.conditionsChangedMd}
              initialPublished={submission?.publishedToCohort ?? false}
              decisionRecord={course?.homework?.reviewMode === "decision"}
            />

            {olderVersions.length > 0 && (
              <details className="text-sm text-graphite-muted">
                <summary className="cursor-pointer">Предыдущие версии ({olderVersions.length})</summary>
                <ul className="mt-2 flex flex-col gap-3">
                  {olderVersions.map((v) => (
                    <li key={v.id} className="rounded-lg border border-hairline p-3">
                      <div className="mb-1 text-xs text-graphite-muted">{v.createdAt.toLocaleString("ru-RU")}</div>
                      <p className="whitespace-pre-wrap">{v.content}</p>
                      {Object.entries(DECISION_FIELD_LABELS).map(([key, label]) => {
                        const value = (v as unknown as Record<string, string | null>)[key];
                        return value ? (
                          <p key={key} className="mt-1">
                            <span className="text-graphite-muted">{label}: </span>
                            {value}
                          </p>
                        ) : null;
                      })}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>

          {feedbackForm && questions.length > 0 && (
            <section className="flex flex-col gap-3 border-t border-hairline pt-6">
              <h2 className="text-lg font-semibold">Фидбек по неделе</h2>
              <FeedbackForm formId={feedbackForm.id} questions={questions} initialAnswers={initialAnswers} />
            </section>
          )}

          <section className="flex flex-col gap-3 border-t border-hairline pt-6">
            <h2 className="text-lg font-semibold">Обсуждение недели</h2>
            <CommentThread
              moduleId={mod.id}
              comments={comments.map((c) => ({
                id: c.id,
                content: c.content,
                createdAt: c.createdAt,
                author: displayName(c.user),
              }))}
            />
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
