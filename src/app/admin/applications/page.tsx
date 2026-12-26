import { applicationPath } from "@/lib/admin-navigation";
import Link from "next/link";
import { CheckCheck, CircleOff, Clock3, Inbox, MailCheck, MailWarning, Plus } from "lucide-react";
import { retryApplicationNotice } from "@/app/apply/actions";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { setApplicationStatus } from "../actions";
import { COURSE_LIST } from "@/content/course-list";
import { acceptProblemMessage } from "@/lib/application-accept";
import { stamp } from "@/lib/school";
import { AdminShell } from "@/components/admin/AdminShell";
import { CourseBadge } from "@/components/admin/CourseBadge";
import { Submit } from "@/components/admin/AdminControls";
import { FilterList } from "@/components/admin/FilterList";
import { Empty, Note, PageTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

type Query = { problem?: string; application?: string; state?: string; result?: string };
const states = { PENDING: "Новая", ACCEPTED: "Принята", REJECTED: "Отклонена" };
export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { problem, application, state, result } = await searchParams;
  const session = await requireAdmin(applicationPath(application, state));
  const [all, cohorts] = await Promise.all([
    prisma.application.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.cohort.findMany({
      orderBy: [{ startDate: "desc" }, { id: "asc" }],
      select: { id: true, name: true, course: true },
    }),
  ]);
  const enrollments = all.length
    ? await prisma.enrollment.findMany({
        where: { user: { email: { in: all.map((a) => a.email) } } },
        select: { user: { select: { email: true } }, cohort: { select: { id: true, course: true, name: true } } },
      })
    : [];
  const hasAccess = new Map(enrollments.map((e) => [e.user.email + "|" + e.cohort.course, e.cohort]));
  const pending = all.filter((a) => a.status === "PENDING").reverse();
  const missing = pending.filter((a) => !a.notifiedAt);
  const ordered = [...pending, ...all.filter((a) => a.status !== "PENDING")];

  return (
    <AdminShell active="applications" email={session.user.email ?? ""}>
      <PageTitle title="Заявки" lead="Сначала показаны те, кто дольше ждёт ответа. Время указано по Тбилиси.">
        <Link href="/admin/groups/new" className={css.primary}>
          <Plus size={17} />
          Новый поток
        </Link>
      </PageTitle>
      {missing.length > 0 && (
        <Note warn>
          Без отметки об отправке письма администратору · {missing.length}. Заявки сохранены.{" "}
          <Link href="/admin/settings#mail">Проверить настройки</Link>
        </Note>
      )}
      {problem === "stale" && <Note warn>Заявка уже изменилась. Проверь её текущий статус.</Note>}
      {result === "accepted" && <Note>Заявка принята. Доступ к курсу открыт.</Note>}
      {result === "rejected" && <Note>Заявка отклонена.</Note>}
      {ordered.length ? (
        <FilterList
          key={application || result || "inbox"}
          hint="Имя, почта или цель обучения"
          initial={state}
          states={[
            ["PENDING", "Новые"],
            ["missing", "Без письма"],
            ["ACCEPTED", "Принятые"],
            ["REJECTED", "Отклонённые"],
          ]}
          rows={ordered.map((a) => {
            const options = cohorts.filter((c) => c.course === a.course);
            const access = hasAccess.get(a.email + "|" + a.course);
            const message =
              application === a.id && problem ? acceptProblemMessage(problem, COURSE_LIST[a.course].title) : null;
            const open = a.status === "PENDING";
            const Icon = open ? Clock3 : a.status === "ACCEPTED" ? CheckCheck : CircleOff;
            return {
              id: "application-" + a.id,
              text: [a.name, a.email, a.workGoal, a.experience].join(" "),
              course: a.course,
              tags: open && !a.notifiedAt ? ["PENDING", "missing"] : [a.status],
              content: (
                <article className={css.panel + " " + css.stack}>
                  <div className={css.line}>
                    <div className={css.tight}>
                      <CourseBadge course={a.course} />
                      <span className={open ? css.attention : a.status === "ACCEPTED" ? css.positive : css.quiet}>
                        <Icon size={14} />
                        {states[a.status]}
                      </span>
                    </div>
                    <time dateTime={a.createdAt.toISOString()} className={css.muted}>
                      {stamp(a.createdAt)}
                    </time>
                  </div>
                  <div className={css.line}>
                    <div>
                      <h2 className="text-xl">{a.name}</h2>
                      <p className={css.help}>{a.email}</p>
                    </div>
                    {a.notifiedAt ? (
                      <span className={css.positive}>
                        <MailCheck size={15} />
                        Письмо администратору отправлено
                      </span>
                    ) : (
                      open && (
                        <form action={retryApplicationNotice.bind(null, a.id)}>
                          <Submit variant="secondary" compact>
                            <MailWarning size={15} />
                            Прислать уведомление
                          </Submit>
                        </form>
                      )
                    )}
                  </div>
                  <dl className={css.grid + " " + css.flat}>
                    <div>
                      <dt className={css.muted}>Опыт</dt>
                      <dd className="mt-1 whitespace-pre-line">{a.experience}</dd>
                    </div>
                    <div>
                      <dt className={css.muted}>Цель обучения</dt>
                      <dd className="mt-1 whitespace-pre-line">{a.workGoal}</dd>
                    </div>
                  </dl>
                  {message && <Note warn>{message}</Note>}
                  {application === a.id && result === "notified" && <Note>Почтовый сервис принял уведомление.</Note>}
                  {application === a.id && result === "unsent" && (
                    <Note warn>Отправка не подтверждена. Проверь настройки почты или повтори позже.</Note>
                  )}
                  {a.status !== "REJECTED" && access && (
                    <p className={css.help}>
                      Доступ открыт в потоке{" "}
                      <Link href={"/admin/groups?cohort=" + access.id} className={css.textLink}>
                        {access.name} →
                      </Link>
                    </p>
                  )}
                  {a.status === "ACCEPTED" && !access && (
                    <Note warn>Заявку приняли раньше. Сейчас доступа к курсу нет.</Note>
                  )}
                  {(open || (a.status === "ACCEPTED" && !access)) && (
                    <div className={css.rule + " " + css.stack}>
                      {!access && options.length === 0 && (
                        <div className={css.line}>
                          <span className={css.help}>Для этого курса ещё нет потока.</span>
                          <Link
                            className={css.secondary}
                            href={"/admin/groups/new?course=" + a.course + "&application=" + a.id}
                          >
                            <Plus size={16} />
                            Создать поток
                          </Link>
                        </div>
                      )}
                      <div className={css.line + " !items-end"}>
                        {(options.length > 0 || access) && (
                          <form
                            action={setApplicationStatus.bind(null, a.id, "ACCEPTED")}
                            className={css.fields + " min-w-0 flex-1 basis-80"}
                          >
                            {!access && (
                              <>
                                <label className={css.field}>
                                  Уровень
                                  <select name="level" required defaultValue="">
                                    <option value="" disabled>
                                      Выбрать уровень
                                    </option>
                                    <option value="NOVICE">Новичок</option>
                                    <option value="STRONG">Уверенный</option>
                                  </select>
                                </label>
                                <label className={css.field + " " + css.grow}>
                                  Поток
                                  <select name="cohortId" defaultValue={options[0]?.id}>
                                    {options.map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.name}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              </>
                            )}
                            <Submit>{open ? "Принять" : "Выдать доступ"}</Submit>
                          </form>
                        )}
                        {open && (
                          <form action={setApplicationStatus.bind(null, a.id, "REJECTED")}>
                            <Submit
                              variant="danger"
                              ask={"Отклонить заявку от " + a.name + "? Существующий доступ не изменится."}
                            >
                              Отклонить
                            </Submit>
                          </form>
                        )}
                      </div>
                      {!access && options.length > 0 && (
                        <p className={css.muted}>После зачисления школа отправит ученику ссылку для входа.</p>
                      )}
                    </div>
                  )}
                </article>
              ),
            };
          })}
        />
      ) : (
        <Empty icon={Inbox} title="Заявок пока нет">
          Когда человек заполнит форму, заявка появится здесь, а школа отправит администратору уведомление.
        </Empty>
      )}
    </AdminShell>
  );
}
