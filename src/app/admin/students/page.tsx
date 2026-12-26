import Link from "next/link";
import { GraduationCap, UserPlus } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { Empty, PageTitle } from "@/components/admin/SchoolUI";
import { MemberList } from "@/components/admin/MemberList";
import css from "@/components/admin/School.module.css";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string; state?: string }>;
}) {
  const session = await requireAdmin("/admin/students");
  const { group, state } = await searchParams;
  const chosen =
    typeof group === "string" && group
      ? await prisma.cohort.findUnique({
          where: { id: group },
          select: { id: true, name: true, _count: { select: { enrollments: true } } },
        })
      : null;
  return (
    <AdminShell active="students" email={session.user.email ?? ""}>
      <PageTitle
        title="Ученики"
        lead="Каждое зачисление показано отдельно. Выбери модуль с работой, чтобы посмотреть решение и разбор."
      >
        <Link className={css.primary} href={chosen ? "/admin/groups?cohort=" + chosen.id + "#enroll" : "/admin/groups"}>
          <UserPlus size={17} />
          {chosen ? "Зачислить в поток" : "Выбрать поток"}
        </Link>
      </PageTitle>
      {chosen?._count.enrollments === 0 ? (
        <Empty icon={GraduationCap} title={"В потоке «" + chosen.name + "» пока нет учеников"}>
          <Link className={css.textLink} href="/admin/students">
            Все ученики →
          </Link>
        </Empty>
      ) : (
        <MemberList current={session.user.id} group={chosen?.id} state={state} />
      )}
    </AdminShell>
  );
}
