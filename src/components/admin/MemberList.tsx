import Link from "next/link";
import { Award, Check, ChevronDown, Clock3, GraduationCap, LockKeyhole, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { removeEnrollment, setUserRole } from "@/app/admin/actions";
import { CERTIFICATE_MODULE_NUMBERS, countAcceptedCertificateModules, formatCertificateDate } from "@/lib/certificates";
import { isAssignableRole } from "@/lib/enrollment";
import { stamp } from "@/lib/school";
import { FilterList } from "./FilterList";
import { CourseBadge } from "./CourseBadge";
import { Submit } from "./AdminControls";
import { Empty } from "./SchoolUI";
import { IssueCertificateForm } from "./IssueCertificateForm";
import css from "./School.module.css";

const roles = { ADMIN: "Администратор", MENTOR: "Наставник", STUDENT: "Ученик", EDITOR: "Редактор", AUTHOR: "Автор" };
const stateLabel = { ACCEPTED: "Принято", SUBMITTED: "На проверке", NEEDS_REVISION: "На доработке" };
const total = CERTIFICATE_MODULE_NUMBERS.length;

export async function MemberList({ current, group, state }: { current: string; group?: string; state?: string }) {
  const cohorts = await prisma.cohort.findMany({
    where: { enrollments: { some: {} } },
    orderBy: [{ startDate: "desc" }, { id: "asc" }],
    select: {
      name: true,
      id: true,
      course: true,
      modules: {
        orderBy: { weekNumber: "asc" },
        select: {
          id: true,
          title: true,
          weekNumber: true,
          courseModuleNumber: true,
          isOpen: true,
          submissions: { select: { id: true, userId: true, status: true } },
        },
      },
      certificates: { select: { userId: true, id: true, issuedAt: true, recipientName: true } },
      enrollments: {
        orderBy: { user: { email: "asc" } },
        select: {
          id: true,
          userId: true,
          level: true,
          user: { select: { id: true, name: true, email: true, role: true } },
          progress: { orderBy: { updatedAt: "desc" }, select: { moduleId: true, step: true, updatedAt: true } },
        },
      },
    },
  });

  if (!cohorts.length)
    return (
      <Empty icon={GraduationCap} title="В потоках пока нет учеников">
        Когда примешь первую заявку, здесь появится прогресс участника.
        <div>
          <Link className={css.textLink} href="/admin/applications">
            Открыть заявки →
          </Link>
        </div>
      </Empty>
    );

  const rows = cohorts.flatMap((c) => {
    const accepted = c.modules.map((m) => ({
      ...m,
      submissions: m.submissions.filter((s) => s.status === "ACCEPTED"),
    }));
    const certByUser = new Map(c.certificates.map((cert) => [cert.userId, cert]));
    const weeks = c.modules.map((m) => ({ ...m, byUser: new Map(m.submissions.map((s) => [s.userId, s])) }));
    return c.enrollments.map((e) => {
      const u = e.user;
      const cert = certByUser.get(u.id);
      const count = countAcceptedCertificateModules(accepted, u.id);
      const tags = [cert ? "issued" : count === total ? "ready" : "learning"];
      if (weeks.some((m) => m.byUser.get(u.id)?.status === "NEEDS_REVISION")) tags.push("revise");
      if (weeks.some((m) => m.byUser.get(u.id)?.status === "SUBMITTED")) tags.push("waiting");
      return {
        id: "member-" + e.id,
        course: c.course,
        text: [u.name, u.email, roles[u.role]].join(" "),
        tags,
        group: { id: c.id, name: c.name },
        content: (
          <article className={css.panel + " " + css.stack}>
            <div className={css.line}>
              <div className="min-w-0">
                <h2 className="text-lg">{u.name || u.email}</h2>
                {u.name && <p className={css.help}>{u.email}</p>}
              </div>
              <div className={css.tight}>
                <CourseBadge course={c.course} />
                <Link className={css.textLink} href={"/admin/groups?cohort=" + c.id}>
                  {c.name} →
                </Link>
              </div>
            </div>
            <div className={css.tight}>
              <span className={css.quiet}>{roles[u.role]}</span>
              <span className={css.quiet}>{e.level === "NOVICE" ? "Новичок" : "Уверенный"}</span>
              {e.progress[0] && (
                <span className={css.muted}>Последний шаг · {stamp(e.progress[0].updatedAt)} (Тбилиси)</span>
              )}
            </div>
            <ol
              className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,132px),1fr))] gap-2"
              aria-label="Модули и работы"
            >
              {weeks.map((m) => {
                const work = m.byUser.get(u.id);
                const progress = e.progress.find((p) => p.moduleId === m.id);
                const status = work?.status;
                const Icon =
                  status === "ACCEPTED"
                    ? Check
                    : status === "SUBMITTED"
                      ? Clock3
                      : status === "NEEDS_REVISION"
                        ? RotateCcw
                        : !m.isOpen
                          ? LockKeyhole
                          : null;
                const tone =
                  status === "ACCEPTED"
                    ? css.positive
                    : status === "SUBMITTED"
                      ? css.badge
                      : status === "NEEDS_REVISION"
                        ? css.attention
                        : css.quiet;
                const title = status
                  ? stateLabel[status]
                  : !m.isOpen
                    ? "Закрыт"
                    : progress
                      ? "Шаг " + (progress.step + 1)
                      : "Не начат";
                const inner = (
                  <>
                    <b className="flex items-center justify-between gap-1">
                      Модуль {String(m.weekNumber).padStart(2, "0")}
                      {Icon && <Icon size={15} />}
                    </b>
                    <span>{title}</span>
                  </>
                );
                return (
                  <li key={m.id}>
                    {work ? (
                      <Link
                        className={tone + " !grid !w-full gap-1 !rounded-xl !p-3 hover:ring-1"}
                        title={m.title}
                        href={"/admin/modules/" + m.id + "#work-" + work.id}
                        prefetch={false}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <div className={tone + " !grid !w-full gap-1 !rounded-xl !p-3"} title={m.title}>
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className={css.rule + " " + css.stack}>
              <div className={css.line}>
                <div className={css.tight}>
                  <Award size={18} className="text-signal" />
                  {cert ? (
                    <Link className={css.textLink} href={"/verify/" + cert.id}>
                      Сертификат · {cert.recipientName} · {formatCertificateDate(cert.issuedAt)} ↗
                    </Link>
                  ) : (
                    <span className={css.help}>
                      Для сертификата принято {count} из {total} работ
                    </span>
                  )}
                </div>
                <details className={css.details}>
                  <summary>
                    <ChevronDown size={16} />
                    Управление доступом
                  </summary>
                  <div className={css.tight}>
                    {isAssignableRole(u.role) && u.id !== current && (
                      <form action={setUserRole.bind(null, u.id, u.role === "MENTOR" ? "STUDENT" : "MENTOR")}>
                        <Submit
                          compact
                          variant="secondary"
                          ask={
                            u.role === "MENTOR"
                              ? "Снять права наставника во всей школе?"
                              : "Наставник сможет читать и проверять работы всех потоков. Назначить этого участника?"
                          }
                        >
                          {u.role === "MENTOR" ? "Снять роль наставника" : "Назначить наставником"}
                        </Submit>
                      </form>
                    )}
                    <form action={removeEnrollment.bind(null, e.id)}>
                      <Submit
                        compact
                        variant="danger"
                        ask={
                          "Отчислить " +
                          (u.name || u.email) +
                          " из потока «" +
                          c.name +
                          "»? Ученик потеряет доступ и сохранённые шаги. Его работы перестанут быть видны группе и ИИ. Оценки и сертификаты сохранятся."
                        }
                      >
                        Отчислить
                      </Submit>
                    </form>
                  </div>
                </details>
              </div>
              {!cert && count === total && <IssueCertificateForm enrollmentId={e.id} name={u.name ?? ""} />}
            </div>
          </article>
        ),
      };
    });
  });
  return (
    <FilterList
      rows={rows}
      hint="Имя, почта или поток"
      group={group}
      initial={state}
      states={[
        ["waiting", "Ждут проверки"],
        ["revise", "Доработка"],
        ["ready", "Можно выдать"],
        ["issued", "С сертификатом"],
      ]}
    />
  );
}
