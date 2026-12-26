import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canAccessStudio, canReviewSubmissions } from "@/lib/require-role";
import Link from "next/link";
import { CalendarDays, MessageSquare, NotebookPen, UsersRound } from "lucide-react";
import { courseChoice, courseLink, requestedWithoutAccess, selectEnrollment } from "@/lib/course-navigation";
import { CourseSwitcher } from "@/components/workspace/CourseSwitcher";
import { ParticipantProfileForm } from "@/components/ParticipantProfileForm";
import { displayName } from "@/lib/display-name";

const TYPE_LABEL: Record<string, string> = {
  KICKOFF: "Знакомство",
  MIDPOINT: "Середина курса",
  FINAL: "Финал",
};

export default async function StreamPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const session = await auth();
  const { course } = await searchParams;
  if (!session?.user) redirect(courseLink("/login?target=stream", typeof course === "string" ? course : undefined));

  const studioAccess = canAccessStudio(session.user.role);
  const reviewAccess = canReviewSubmissions(session.user.role);

  const memberships = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    orderBy: [{ cohort: { startDate: "desc" } }, { cohortId: "asc" }],
    select: { id: true, cohort: { select: { id: true, name: true, course: true } } },
  });
  const missing = requestedWithoutAccess(memberships, course);
  if (missing) redirect(courseLink("/", missing));
  const selected = selectEnrollment(memberships, course);
  const enrollment =
    selected &&
    (await prisma.enrollment.findUnique({
      where: { id: selected.id, userId: session.user.id },
      include: {
        cohort: {
          include: {
            liveSessions: { orderBy: { scheduledAt: "asc" } },
            enrollments: { include: { user: { select: { id: true, name: true } } } },
          },
        },
      },
    }));

  if (!enrollment) {
    return (
      <WorkspaceShell
        active="stream"
        email={session.user.email ?? ""}
        canAccessStudio={studioAccess}
        canReviewSubmissions={reviewAccess}
      >
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-2xl border border-hairline bg-white/40 px-6 py-16 text-center">
          <h1 className="text-xl font-semibold">Пока нет активного потока</h1>
          <p className="max-w-[48ch] text-graphite-muted">
            После зачисления здесь появятся твоя группа и обсуждения по урокам.
          </p>
          <Link className="font-semibold text-signal hover:underline" href="/learn">
            Выбрать курс →
          </Link>
        </div>
      </WorkspaceShell>
    );
  }

  const myEnrollment = enrollment.cohort.enrollments.find((e) => e.userId === session.user.id)!;
  const now = new Date();
  const myName = myEnrollment.user.name;

  const recentComments = await prisma.moduleComment.findMany({
    where: { module: { cohortId: enrollment.cohortId, isOpen: true } },
    include: { user: { select: { name: true } }, module: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const sharedSubmissions = await prisma.submission.findMany({
    where: {
      publishedToCohort: true,
      userId: { in: enrollment.cohort.enrollments.map((e) => e.userId) },
      module: { cohortId: enrollment.cohortId, isOpen: true },
    },
    include: {
      user: { select: { name: true } },
      module: true,
      versions: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <WorkspaceShell
      active="stream"
      email={session.user.email ?? ""}
      canAccessStudio={studioAccess}
      canReviewSubmissions={reviewAccess}
      breadcrumb={enrollment.cohort.name}
      courseId={enrollment.cohortId}
      courseKey={enrollment.cohort.course}
    >
      <div className="mx-auto flex max-w-[1060px] flex-col gap-6 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[clamp(28px,3vw,36px)] leading-tight font-bold tracking-[-.04em]">Мой поток</h1>
          <CourseSwitcher courses={memberships.map(courseChoice)} current={enrollment.cohortId} />
        </div>
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="grid min-w-0 gap-6">
            <section className="min-w-0 rounded-[20px] border border-hairline bg-white p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
                <CalendarDays className="text-signal" size={21} />
                Встречи
              </h2>
              <ul className="flex flex-col gap-2">
                {enrollment.cohort.liveSessions.map((ls) => (
                  <li
                    key={ls.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sky-tint p-3 text-sm"
                  >
                    <span>
                      {TYPE_LABEL[ls.type]} —{" "}
                      {ls.scheduledAt.toLocaleString("ru-RU", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Tbilisi",
                      }) + " (Тбилиси)"}
                      <span className="ml-2 text-xs text-graphite-muted">
                        {ls.scheduledAt > now ? "предстоит" : "прошла"}
                      </span>
                    </span>
                    {ls.scheduledAt > now && (
                      <a href={ls.link} className="font-medium text-ink underline">
                        Присоединиться
                      </a>
                    )}
                  </li>
                ))}
                {enrollment.cohort.liveSessions.length === 0 && (
                  <li className="text-sm text-graphite-muted">
                    Встречи пока не назначены. Уроки можно проходить самостоятельно.
                  </li>
                )}
              </ul>
            </section>

            <section className="min-w-0 rounded-[20px] border border-hairline bg-white p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
                <UsersRound className="shrink-0 text-signal" size={21} />
                Участники · {enrollment.cohort.enrollments.length}
              </h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {enrollment.cohort.enrollments.map((e) => (
                  <li key={e.id} className="rounded-xl bg-[var(--surface)] p-4 text-sm">
                    <div className="mb-1 font-semibold text-sky-deep">
                      {displayName(e.user)}
                      {e.userId === session.user.id && <span className="ml-1 text-xs text-graphite-muted">(ты)</span>}
                    </div>
                    {e.doingNow && <div className="text-graphite-muted">Сейчас делает · {e.doingNow}</div>}
                    {e.exploring && <div className="text-graphite-muted">Изучает · {e.exploring}</div>}
                    {e.canHelpWith && <div className="text-graphite-muted">Может помочь · {e.canHelpWith}</div>}
                    {!e.doingNow && !e.exploring && !e.canHelpWith && (
                      <div className="text-graphite-muted">Профиль ещё не заполнен</div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="min-w-0 rounded-[20px] border border-hairline bg-white p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
                <NotebookPen className="shrink-0 text-signal" size={21} />
                Работы группы
              </h2>
              <ul className="flex flex-col gap-2">
                {sharedSubmissions.map((s) => (
                  <li key={s.id} className="rounded-xl bg-[var(--surface)] p-4 text-sm">
                    <Link
                      className="mb-1 block text-sm font-semibold text-signal hover:underline"
                      href={"/modules/" + s.moduleId}
                    >
                      Модуль {s.module.weekNumber} · {s.module.title}
                    </Link>
                    <span className="text-graphite-muted">{displayName(s.user)}: </span>
                    {s.versions[0]?.content}
                  </li>
                ))}
                {sharedSubmissions.length === 0 && (
                  <li className="text-sm text-graphite-muted">
                    Работы видны только автору и проверяющим, пока автор сам не поделится решением в потоке.
                  </li>
                )}
              </ul>
            </section>

            <section className="min-w-0 rounded-[20px] border border-hairline bg-white p-5 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
                <MessageSquare className="shrink-0 text-signal" size={21} />
                Недавние обсуждения
              </h2>
              <ul className="flex flex-col gap-2">
                {recentComments.map((c) => (
                  <li key={c.id} className="rounded-xl bg-[var(--surface)] p-4 text-sm">
                    <Link
                      className="mb-1 block text-sm font-semibold text-signal hover:underline"
                      href={"/modules/" + c.moduleId}
                    >
                      Модуль {c.module.weekNumber} · {c.module.title}
                    </Link>
                    <span className="text-graphite-muted">{displayName(c.user)}: </span>
                    {c.content}
                  </li>
                ))}
                {recentComments.length === 0 && (
                  <li className="text-sm text-graphite-muted">
                    Обсуждений пока нет — они появляются на странице урока.
                  </li>
                )}
              </ul>
            </section>
          </div>
          <ParticipantProfileForm
            key={enrollment.cohortId}
            cohortId={enrollment.cohortId}
            initial={{
              name: myName ?? "",
              doingNow: myEnrollment.doingNow ?? "",
              exploring: myEnrollment.exploring ?? "",
              canHelpWith: myEnrollment.canHelpWith ?? "",
            }}
          />
        </div>
      </div>
    </WorkspaceShell>
  );
}
