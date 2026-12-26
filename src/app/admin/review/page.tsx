import Link from "next/link";
import { CheckCheck, Settings2 } from "lucide-react";
import { requireRole } from "@/lib/require-role";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";
import { WorkCard, agentAllowed, reviewIncludes } from "@/components/admin/WorkCard";
import { FilterList } from "@/components/admin/FilterList";
import { Empty, PageTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

export default async function ReviewQueuePage() {
  const session = await requireRole(["ADMIN", "MENTOR"], "/admin/review");
  const mentor = session.user.role === "MENTOR";
  const work = await prisma.submission.findMany({ where: { status: "SUBMITTED" }, include: reviewIncludes });
  // A resubmission keeps the original submission's creation time.
  const last = (row: (typeof work)[number]) => (row.versions[0]?.createdAt ?? row.createdAt).getTime();
  work.sort((a, b) => last(a) - last(b));

  return (
    <AdminShell active="review" email={session.user.email ?? ""} mentor={mentor}>
      <PageTitle
        title="Проверка работ"
        lead="Сверху работы, которые дольше ждут проверки с момента последней отправки. У каждого задания свои критерии."
      >
        {!mentor && (
          <Link href="/admin/settings#agent" className={css.secondary}>
            <Settings2 size={17} />
            Подключение агента
          </Link>
        )}
      </PageTitle>
      {work.length ? (
        <FilterList
          hint="Ученик, почта или название модуля"
          states={[
            ["human", "Только наставник"],
            ["agent", "Доступно агенту"],
          ]}
          rows={work.map((s) => ({
            id: "pending-" + s.id,
            text: [s.user.name, s.user.email, s.module.title].join(" "),
            course: s.module.cohort.course,
            group: { id: s.module.cohort.id, name: s.module.cohort.name },
            tags: [agentAllowed(s) ? "agent" : "human"],
            content: <WorkCard work={s} />,
          }))}
        />
      ) : (
        <Empty icon={CheckCheck} title="Все работы проверены">
          Новые и доработанные решения появятся здесь после отправки.
        </Empty>
      )}
    </AdminShell>
  );
}
