import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canAccessStudio, canReviewSubmissions } from "@/lib/require-role";
import { PublicLanding } from "@/components/landing/PublicLanding";
import { WorkspaceOverview, type CourseAccess } from "@/components/workspace/dashboard";
import { MINI_COURSES } from "@/content/courses";
import { getFeaturedJournal } from "@/content/journal";
import { getCourse } from "@/content/course-catalog";
import { pickNextStep, type NextStep } from "@/lib/next-step";

const TYPE_LABEL: Record<string, string> = {
  KICKOFF: "Кикофф",
  MIDPOINT: "Середина",
  FINAL: "Финал",
};

import { countAcceptedCertificateModules } from "@/lib/certificates";
import { totalMaxScore } from "@/lib/homework-scoring";

export default async function Home({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const session = await auth();

  if (!session?.user) {
    return <PublicLanding />;
  }

  const { view: requested } = await searchParams;
  const view = requested === "certificates" || requested === "feedback" ? requested : "overview";
  const userId = session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  // Every cohort the person is enrolled in is one course they have access
  // to. Newest cohort first: it drives "next step" and the breadcrumb.
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    orderBy: { cohort: { startDate: "desc" } },
    include: {
      progress: { select: { moduleId: true, step: true, updatedAt: true }, orderBy: { updatedAt: "desc" } },
      cohort: {
        include: {
          liveSessions: { orderBy: { scheduledAt: "asc" } },
          modules: { orderBy: { weekNumber: "asc" } },
        },
      },
    },
  });

  const moduleIds = enrollments.flatMap((e) => e.cohort.modules.map((m) => m.id));
  const [submissions, me, certificates, applications] = await Promise.all([
    moduleIds.length > 0
      ? prisma.submission.findMany({
          where: { userId, moduleId: { in: moduleIds } },
          select: {
            moduleId: true,
            status: true,
            feedback: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { content: true, scores: true, createdAt: true, agentVersionId: true },
            },
          },
        })
      : [],
    prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
    prisma.certificate.findMany({
      where: { userId },
      select: { id: true, cohortId: true, courseTitle: true, issuedAt: true },
      orderBy: { issuedAt: "desc" },
    }),
    session.user.email
      ? prisma.application.findMany({
          where: { email: session.user.email, status: "PENDING" },
          select: { course: true },
        })
      : [],
  ]);
  const statusByModule = new Map(submissions.map((s) => [s.moduleId, s.status]));

  const now = new Date();
  const byModule = new Map(submissions.map((s) => [s.moduleId, s]));
  const courses: CourseAccess[] = enrollments.map((e) => {
    const course = getCourse(e.cohort.course);
    const live = e.cohort.liveSessions.find((s) => s.scheduledAt > now);
    return {
      id: e.cohort.id,
      courseTitle: course.title,
      cohortName: e.cohort.name,
      session: live
        ? {
            label: TYPE_LABEL[live.type],
            when:
              live.scheduledAt.toLocaleString("ru-RU", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Tbilisi",
              }) + " (Тбилиси)",
            link: live.link,
          }
        : null,
      accepted: countAcceptedCertificateModules(
        e.cohort.modules.map((m) => ({
          ...m,
          submissions: statusByModule.get(m.id) === "ACCEPTED" ? [{ userId }] : [],
        })),
        userId,
      ),
      weeks: e.cohort.modules.map((m) => {
        const submitted = byModule.get(m.id);
        const latest = submitted?.status !== "SUBMITTED" ? submitted?.feedback[0] : undefined;
        const pos = e.progress.find((p) => p.moduleId === m.id);
        const content = m.isOpen ? course.getContent(m.courseModuleNumber) : null;
        return {
          id: m.id,
          weekNumber: m.weekNumber,
          title: m.title,
          isOpen: m.isOpen,
          status: submitted?.status,
          task: content?.homework?.title,
          steps: content?.prototype.steps.length,
          position: pos ? pos.step + 1 : undefined,
          feedback: latest?.content,
          agent: !!latest?.agentVersionId,
          feedbackDate: latest?.createdAt.toLocaleDateString("ru-RU"),
          score: Array.isArray(latest?.scores)
            ? latest.scores.map(Number).reduce((a, b) => a + b, 0) + " / " + totalMaxScore(course.scoring) + " баллов"
            : undefined,
        };
      }),
    };
  });

  // The first cohort with something to act on wins; otherwise the newest one.
  const steps = enrollments.map((e) => pickNextStep(e.cohort.modules, statusByModule));
  const nextStep: NextStep | null =
    steps.find((s) => s.kind === "revision") ?? steps.find((s) => s.kind === "start") ?? steps[0] ?? null;

  const initialId =
    nextStep && "week" in nextStep
      ? courses.find((c) => c.weeks.some((w) => w.id === nextStep.week.id))?.id
      : undefined;
  const featured = getFeaturedJournal();

  return (
    <WorkspaceShell
      active={view}
      email={session.user.email ?? ""}
      canAccessStudio={canAccessStudio(session.user.role)}
      canReviewSubmissions={canReviewSubmissions(session.user.role)}
    >
      <WorkspaceOverview
        data={{
          courses,
          certificates,
          nextStep,
          needsName: !me?.name,
          nextSession: null,
          view,
          initialId,
          name: me?.name || "",
          pending: applications.map((a) => getCourse(a.course).title),
          miniCourses: MINI_COURSES,
          journal: { href: `/journal/${featured.slug}`, title: featured.title, dek: featured.dek },
          isAdmin,
        }}
      />
    </WorkspaceShell>
  );
}
