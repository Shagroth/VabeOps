import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canAccessStudio, canReviewSubmissions } from "@/lib/require-role";
import { DashboardHeader, NoCohortCard } from "@/components/workspace/dashboard";
import { CourseSwitcher } from "@/components/workspace/CourseSwitcher";
import { Program } from "@/components/workspace/Program";
import { courseChoice, courseLink, requestedWithoutAccess, selectEnrollment } from "@/lib/course-navigation";

export default async function ModulesPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const session = await auth();
  const { course } = await searchParams;
  if (!session?.user) redirect(courseLink("/login?target=modules", typeof course === "string" ? course : undefined));
  const userId = session.user.id;
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    orderBy: [{ cohort: { startDate: "desc" } }, { cohortId: "asc" }],
    select: { id: true, cohort: { select: { id: true, name: true, course: true } } },
  });
  const missing = requestedWithoutAccess(enrollments, course);
  if (missing) redirect(courseLink("/", missing));
  const active = selectEnrollment(enrollments, course);
  const modules = active
    ? await prisma.module.findMany({
        where: { cohortId: active.cohort.id },
        orderBy: { weekNumber: "asc" },
        select: {
          id: true,
          weekNumber: true,
          title: true,
          isOpen: true,
          courseModuleNumber: true,
          submissions: { where: { userId }, select: { status: true } },
          progress: { where: { enrollmentId: active.id }, select: { step: true } },
        },
      })
    : [];

  return (
    <WorkspaceShell
      active="program"
      email={session.user.email ?? ""}
      canAccessStudio={canAccessStudio(session.user.role)}
      canReviewSubmissions={canReviewSubmissions(session.user.role)}
      breadcrumb={active?.cohort.name}
      courseId={active?.cohort.id}
      courseKey={active?.cohort.course}
    >
      <div className="mx-auto flex max-w-[1080px] flex-col gap-7">
        {active ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-[clamp(28px,3vw,36px)] leading-tight font-bold tracking-[-.04em]">Мои уроки</h1>
              <CourseSwitcher courses={enrollments.map(courseChoice)} current={active.cohort.id} />
            </div>
            <Program
              course={active.cohort.course}
              id={active.cohort.id}
              rows={modules.map((m) => ({
                ...m,
                status: m.submissions[0]?.status,
                position: m.progress[0]?.step,
              }))}
            />
          </>
        ) : (
          <>
            <DashboardHeader eyebrow="Мои уроки" title="Программа появится после зачисления" />
            <NoCohortCard isAdmin={session.user.role === "ADMIN"} />
          </>
        )}
      </div>
    </WorkspaceShell>
  );
}
