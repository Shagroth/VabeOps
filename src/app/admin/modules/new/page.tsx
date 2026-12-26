import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { getCourse } from "@/content/course-catalog";
import { AdminShell } from "@/components/admin/AdminShell";
import { ModuleEditor } from "@/components/admin/ModuleEditor";
import { PageTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

export default async function NewModulePage({ searchParams }: { searchParams: Promise<{ cohortId?: string }> }) {
  const session = await requireAdmin("/admin/modules/new");
  const { cohortId } = await searchParams;
  if (typeof cohortId !== "string" || !cohortId) redirect("/admin/groups");
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    select: {
      id: true,
      name: true,
      course: true,
      modules: { select: { weekNumber: true }, orderBy: { weekNumber: "desc" }, take: 1 },
    },
  });
  if (!cohort) notFound();
  const course = getCourse(cohort.course);
  return (
    <AdminShell active="groups" email={session.user.email ?? ""} detail={cohort.name}>
      <Link href={"/admin/groups?cohort=" + cohortId} className={css.textLink}>
        <ArrowLeft size={16} />К потоку
      </Link>
      <PageTitle title="Новый модуль" lead={course.title + " · " + cohort.name} />
      <div className={css.panel + " max-w-[900px]"}>
        <ModuleEditor
          modules={course.modules}
          initial={{ cohortId, weekNumber: (cohort.modules[0]?.weekNumber ?? 0) + 1 }}
        />
      </div>
    </AdminShell>
  );
}
