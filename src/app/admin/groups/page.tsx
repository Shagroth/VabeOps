import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ExternalLink,
  Eye,
  GraduationCap,
  Layers,
  LockKeyhole,
  LockKeyholeOpen,
  Pencil,
  Plus,
  UserPlus,
} from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { COURSE_LIST, courseImage } from "@/content/course-list";
import { getCourse } from "@/content/course-catalog";
import { planProgramWeeks } from "@/lib/course-module-link";
import { meetingUrl, stamp } from "@/lib/school";
import { createLiveSession, createProgramWeeks, enrollParticipant, setModuleOpen } from "../actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { CourseBadge } from "@/components/admin/CourseBadge";
import { Submit } from "@/components/admin/AdminControls";
import { FilterList } from "@/components/admin/FilterList";
import { Empty, Note, PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

type Query = { cohort?: string; created?: string; meeting?: string; enrolled?: string; problem?: string };
const meetingLabels = { KICKOFF: "Знакомство", MIDPOINT: "Середина курса", FINAL: "Финал" };

export default async function GroupsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const session = await requireAdmin("/admin/groups");
  const query = await searchParams;
  const id = typeof query.cohort === "string" ? query.cohort : undefined;
  const cohorts = await prisma.cohort.findMany({
    where: id ? { id } : undefined,
    orderBy: [{ startDate: "desc" }, { id: "asc" }],
    select: {
      id: true,
      course: true,
      name: true,
      startDate: true,
      _count: { select: { enrollments: true } },
      modules: {
        orderBy: { weekNumber: "asc" },
        select: {
          id: true,
          weekNumber: true,
          courseModuleNumber: true,
          title: true,
          isOpen: true,
          _count: { select: { submissions: true } },
        },
      },
    },
  });
  const email = session.user.email ?? "";
  if (!id)
    return (
      <AdminShell active="groups" email={email}>
        <PageTitle title="Потоки" lead="Здесь можно открыть уроки, добавить участников и запланировать встречу.">
          <Link className={css.primary} href="/admin/groups/new">
            <Plus size={17} />
            Новый поток
          </Link>
        </PageTitle>
        {cohorts.length === 0 ? (
          <Empty icon={Layers} title="Пока нет потоков">
            Создай первый поток. Все пять модулей курса появятся в нём автоматически.
          </Empty>
        ) : (
          <FilterList
            hint="Найти поток или курс"
            states={[
              ["learning", "С учениками"],
              ["empty", "Без учеников"],
            ]}
            rows={cohorts.map((c) => ({
              id: "group-" + c.id,
              text: c.name,
              course: c.course,
              tags: [c._count.enrollments ? "learning" : "empty"],
              content: (
                <article className={css.panel + " " + css.line}>
                  <div className="flex min-w-0 flex-1 basis-80 flex-wrap items-center gap-4">
                    <Image
                      src={courseImage(c.course)}
                      alt=""
                      width={146}
                      height={88}
                      unoptimized
                      className="h-[85px] w-[140px] shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1 basis-44">
                      <CourseBadge course={c.course} />
                      <h2 className="mt-2 text-[20px]">
                        <Link href={"/admin/groups?cohort=" + c.id} className="hover:text-signal">
                          {c.name}
                        </Link>
                      </h2>
                      <p className={css.muted + " mt-1"}>
                        Старт {stamp(c.startDate, false)} · Открыто модулей {c.modules.filter((m) => m.isOpen).length}{" "}
                        из {c.modules.length}
                      </p>
                    </div>
                  </div>
                  <div className={css.tight}>
                    <Link className={css.secondary} href={"/admin/students?group=" + c.id}>
                      <GraduationCap size={17} />
                      Ученики · {c._count.enrollments}
                    </Link>
                    <Link className={css.primary} href={"/admin/groups?cohort=" + c.id}>
                      Открыть <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              ),
            }))}
          />
        )}
      </AdminShell>
    );

  const group = cohorts[0];
  if (!group) notFound();
  const sessions = await prisma.liveSession.findMany({ where: { cohortId: id }, orderBy: { scheduledAt: "asc" } });
  const track = getCourse(group.course);
  const missing = planProgramWeeks(
    track.modules,
    group.modules.map((m) => m.weekNumber),
  );
  const intro = COURSE_LIST[group.course];
  return (
    <AdminShell active="groups" email={email} detail={group.name}>
      <Link className={css.textLink} href="/admin/groups">
        <ArrowLeft size={16} />
        Все потоки
      </Link>
      <PageTitle title={group.name} lead={intro.title + " · Старт " + stamp(group.startDate, false)}>
        <div className={css.tight}>
          <Link href={"/admin/students?group=" + group.id} className={css.secondary}>
            <GraduationCap size={17} />
            Ученики · {group._count.enrollments}
          </Link>
          <a href="#enroll" className={css.primary}>
            <UserPlus size={17} />
            Зачислить
          </a>
        </div>
      </PageTitle>
      {query.created && (
        <Note>
          Поток готов. Открыто модулей {group.modules.filter((m) => m.isOpen).length} из {group.modules.length}.{" "}
          <Link href="/admin/applications">Перейти к заявкам</Link>
        </Note>
      )}
      <section className={css.panel + " " + css.stack}>
        <SectionTitle
          icon={BookOpen}
          action={
            <Link className={css.textLink} href={"/admin/modules/new?cohortId=" + group.id}>
              <Plus size={17} />
              Добавить модуль
            </Link>
          }
        >
          Программа потока
        </SectionTitle>
        <div>
          {group.modules.map((m) => (
            <div key={m.id} className={css.line + " border-t border-slate-100 py-3"}>
              <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-sky-tint text-sm font-semibold text-signal">
                  {String(m.weekNumber).padStart(2, "0")}
                </span>
                <div>
                  <h3>
                    <Link className="hover:text-signal" href={"/admin/modules/" + m.id}>
                      {m.title}
                    </Link>
                  </h3>
                  <div className={css.tight + " mt-1.5"}>
                    <span className={m.isOpen ? css.positive : css.quiet}>{m.isOpen ? "Открыт" : "Закрыт"}</span>
                    <span className={css.muted}>
                      {m.courseModuleNumber ? "Модуль курса 0" + m.courseModuleNumber : "Материал автора"} · Работы{" "}
                      {m._count.submissions}
                    </span>
                  </div>
                </div>
              </div>
              <div className={css.tight}>
                {m.courseModuleNumber && (
                  <Link
                    href={"/admin/preview/" + group.course + "/" + m.courseModuleNumber}
                    prefetch={false}
                    className={css.secondary + " " + css.small}
                  >
                    <Eye size={15} />
                    Урок
                  </Link>
                )}
                <Link className={css.secondary + " " + css.small} href={"/admin/modules/" + m.id}>
                  <Pencil size={15} />
                  Редактор
                </Link>
                <form action={setModuleOpen.bind(null, m.id, !m.isOpen)}>
                  <Submit
                    compact
                    variant={m.isOpen ? "secondary" : "primary"}
                    ask={m.isOpen ? "Закрыть этот модуль для всего потока? Работы сохранятся." : undefined}
                  >
                    {m.isOpen ? <LockKeyhole size={14} /> : <LockKeyholeOpen size={14} />}
                    {m.isOpen ? "Закрыть" : "Открыть"}
                  </Submit>
                </form>
              </div>
            </div>
          ))}
        </div>
        {missing.length > 0 && (
          <form action={createProgramWeeks}>
            <input type="hidden" name="cohortId" value={group.id} />
            <Submit variant="secondary">Добавить и открыть недостающие модули · {missing.length}</Submit>
          </form>
        )}
      </section>
      <section id="enroll" className={css.panel + " " + css.stack}>
        <SectionTitle icon={UserPlus}>Зачислить по почте</SectionTitle>
        {query.enrolled && (
          <Note>
            Доступ к потоку открыт. <Link href={"/admin/students?group=" + group.id}>Посмотреть учеников</Link>
          </Note>
        )}
        {query.problem === "enroll" && <Note warn>Проверь адрес, уровень и длину имени.</Note>}
        <p className={css.help}>
          Участник сможет запросить ссылку для входа по этой почте. Чтобы сразу отправить приглашение по заявке, открой{" "}
          <Link className={css.textLink} href="/admin/applications">
            Заявки
          </Link>
          .
        </p>
        <form action={enrollParticipant} className={css.fields}>
          <input type="hidden" name="cohortId" value={group.id} />
          <label className={css.field + " " + css.grow}>
            Почта
            <input type="email" name="email" placeholder="Имя@домен" required maxLength={254} autoComplete="off" />
          </label>
          <label className={css.field}>
            Имя в группе
            <input name="name" placeholder="По желанию" maxLength={60} autoComplete="off" />
          </label>
          <label className={css.field}>
            Уровень
            <select name="level" defaultValue="NOVICE">
              <option value="NOVICE">Новичок</option>
              <option value="STRONG">Уверенный</option>
            </select>
          </label>
          <Submit>Зачислить</Submit>
        </form>
      </section>
      <section id="meetings" className={css.panel + " " + css.stack}>
        <SectionTitle icon={CalendarDays}>Встречи</SectionTitle>
        {query.meeting && <Note>Встреча появилась в кабинете потока.</Note>}
        {query.problem === "meeting" && <Note warn>Укажи дату, время и действующую ссылку с https.</Note>}
        {sessions.length ? (
          <ul className={css.stack}>
            {sessions.map((ls) => (
              <li key={ls.id} className={css.flat + " " + css.line}>
                <b>{meetingLabels[ls.type]}</b>
                <span>{stamp(ls.scheduledAt)} (Тбилиси)</span>
                {meetingUrl(ls.link) && (
                  <a href={ls.link} className={css.textLink} target="_blank" rel="noreferrer">
                    К встрече <ExternalLink size={15} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className={css.help}>Встреч нет. Для самостоятельного потока можно оставить раздел пустым.</p>
        )}
        <form className={css.fields} action={createLiveSession}>
          <input type="hidden" name="cohortId" value={group.id} />
          <label className={css.field}>
            Тип встречи
            <select name="type">
              {Object.entries(meetingLabels).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className={css.field + " " + css.grow}>
            Дата и время в Тбилиси
            <input type="datetime-local" name="scheduledAt" required />
          </label>
          <label className={css.field + " " + css.grow}>
            Ссылка
            <input type="url" name="link" required pattern="https://.+" placeholder="https://meet.google.com/…" />
          </label>
          <Submit>Добавить</Submit>
        </form>
      </section>
    </AdminShell>
  );
}
