import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Inbox,
  Layers,
  MailWarning,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { plural, SCHOOL_ZONE, stamp, timeline } from "@/lib/school";
import { COURSE_KEYS, COURSE_LIST, courseImage } from "@/content/course-list";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import { CourseBadge } from "@/components/admin/CourseBadge";
import css from "@/components/admin/School.module.css";
import ds from "@/components/admin/Dashboard.module.css";

function Airspace() {
  return (
    <svg aria-hidden="true" className={ds.air} viewBox="0 0 340 252" fill="none" preserveAspectRatio="xMaxYMid slice">
      <defs>
        <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r=".85" fill="#d0dcff" opacity=".46" />
        </pattern>
        <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#9fbdff" />
        </linearGradient>
      </defs>
      <circle cx="245" cy="126" r="160" fill="url(#dots)" />
      {[82, 112, 146].map((r) => (
        <circle key={r} cx="247" cy="128" r={r} stroke="white" strokeOpacity=".17" />
      ))}
      <path
        d="M-20 240C90 175 128 259 184 197S106 157 152 199Q195 236 253 113"
        stroke="#ff8b7d"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <g transform="rotate(18 246 108)">
        <path d="M245 31 315 91 242 189 182 91Z" fill="url(#wing)" />
        <path d="M245 31 245 95 182 91Z" fill="#fff" />
        <path d="m245 95 70-4-73 98Z" fill="#85a8fd" />
        <path d="m245 31 70 60-70 4Z" fill="#c8dcff" />
        <path d="M245 31 242 189M182 91 245 95 315 91" stroke="#fff" strokeWidth="1.5" />
      </g>
      <path d="m122 61 3 10 10 3-10 3-3 10-3-10-10-3 10-3Zm162 120 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="white" />
      <path d="M158 176 140 166 139 180 169 171 168 186Z" fill="#ffa27e" />
      <path d="M65 255Q134 198 234 227T365 198" stroke="#e3f8ff" opacity=".4" />
    </svg>
  );
}

function Activity({ days }: { days: ReturnType<typeof timeline> }) {
  const peak = Math.max(1, ...days.flatMap((d) => [d.applications, d.submissions]));
  const apps = days.reduce((n, d) => n + d.applications, 0);
  const jobs = days.reduce((n, d) => n + d.submissions, 0);
  return (
    <section className={css.panel + " " + ds.activity}>
      <SectionTitle action={<span className={css.muted}>7 дней</span>}>Активность</SectionTitle>
      <div className={ds.legend}>
        <span>
          Заявки <b>{apps}</b>
        </span>
        <span>
          Версии работ <b>{jobs}</b>
        </span>
      </div>
      <ol className={ds.plot} aria-label="Заявки и отправленные версии работ за семь дней по Тбилиси">
        {days.map((day) => (
          <li key={day.key} title={day.date + " · Заявки " + day.applications + " · Версии работ " + day.submissions}>
            <div className={ds.columns} aria-hidden="true">
              {[day.applications, day.submissions].map((value, i) => (
                <i key={i} style={{ height: (100 * value) / peak + "%" }} data-zero={value === 0}>
                  {value > 0 && <b>{value}</b>}
                </i>
              ))}
            </div>
            <span aria-hidden="true">{day.label}</span>
            <span className="sr-only">
              {day.date}, заявки {day.applications}, версии работ {day.submissions}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function AdminPage() {
  const session = await requireAdmin();
  const now = new Date();
  const since = new Date(now.getTime() - 7 * 86400000);
  const pending = { status: "PENDING" as const };
  const review = { status: "SUBMITTED" as const };
  const [apps, recent, unseen, waiting, agent, learners, certs, cohorts, submitted, received, next] = await Promise.all(
    [
      prisma.application.count({ where: pending }),
      prisma.application.findMany({
        where: pending,
        orderBy: { createdAt: "asc" },
        take: 4,
        select: { id: true, name: true, course: true, notifiedAt: true, createdAt: true },
      }),
      prisma.application.count({ where: { ...pending, notifiedAt: null } }),
      prisma.submission.count({ where: review }),
      prisma.submission.count({
        where: { ...review, agentReviewAllowed: true, module: { isOpen: true }, versions: { some: {} } },
      }),
      prisma.user.count({ where: { role: "STUDENT", enrollments: { some: {} } } }),
      prisma.certificate.count(),
      prisma.cohort.findMany({
        orderBy: [{ startDate: "desc" }, { id: "asc" }],
        select: {
          id: true,
          course: true,
          name: true,
          startDate: true,
          _count: { select: { enrollments: true, modules: true } },
        },
      }),
      prisma.submissionVersion.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.application.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      prisma.liveSession.findFirst({
        where: { scheduledAt: { gte: now } },
        orderBy: { scheduledAt: "asc" },
        select: { cohortId: true, cohort: { select: { name: true } }, scheduledAt: true },
      }),
    ],
  );
  const days = timeline(
    now,
    received.map((d) => d.createdAt),
    submitted.map((d) => d.createdAt),
  );
  const stats: [LucideIcon, string, number, string, string][] = [
    [Inbox, "Новые заявки", apps, unseen ? `Без письма · ${unseen}` : "К зачислению", "/admin/applications"],
    [ClipboardCheck, "На проверке", waiting, `Доступно агенту · ${agent}`, "/admin/review"],
    [GraduationCap, "Ученики", learners, `Потоки · ${cohorts.length}`, "/admin/students"],
    [Award, "Сертификаты", certs, "Выдано за всё время", "/admin/students?state=issued"],
  ];
  const priority = apps
    ? {
        title: `${apps} ${plural(apps, "новая заявка", "новые заявки", "новых заявок")}`,
        help: unseen
          ? `Без отметки об отправке уведомления · ${unseen}. Письмо можно запросить повторно.`
          : `Первая в очереди с ${recent[0] ? stamp(recent[0].createdAt, false) : "сегодня"}. Выбери поток и открой доступ.`,
        link: "/admin/applications",
        label: "Разобрать заявки",
      }
    : waiting
      ? {
          title: `На проверке · ${waiting}`,
          help: `Нужна проверка наставника · ${waiting - agent}. Согласие на разбор агентом · ${agent}.`,
          link: "/admin/review",
          label: "Открыть работы",
        }
      : next
        ? {
            title: "Ближайшая встреча",
            help: next.cohort.name + " · " + stamp(next.scheduledAt) + " (Тбилиси)",
            link: "/admin/groups?cohort=" + next.cohortId + "#meetings",
            label: "Открыть поток",
          }
        : {
            title: "Очереди пусты",
            help: "Все заявки и работы разобраны. Можно проверить программы и подготовить следующий набор.",
            link: "/admin/groups",
            label: "К потокам",
          };
  return (
    <AdminShell active="overview" email={session.user.email ?? ""}>
      <PageTitle title="Обзор школы">
        <Link className={css.primary} href="/admin/groups/new">
          <Plus size={17} />
          Новый поток
        </Link>
      </PageTitle>
      <div className={ds.lead}>
        <section className={ds.priority}>
          <Airspace />
          <div>
            <span>
              <CalendarDays size={16} />
              {now.toLocaleDateString("ru-RU", {
                timeZone: SCHOOL_ZONE,
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </span>
            <h2>{priority.title}</h2>
            <p>{priority.help}</p>
            <Link href={priority.link}>
              {priority.label}
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
        <Activity days={days} />
      </div>
      <section className={ds.stats} aria-label="Сводка по школе">
        {stats.map(([Icon, title, n, caption, href]) => (
          <Link key={title} href={href}>
            <div>
              <span>
                <Icon size={19} />
              </span>
              {title}
              <ArrowUpRight size={16} />
            </div>
            <b>{n}</b>
            <p>{caption}</p>
          </Link>
        ))}
      </section>
      <div className={ds.split}>
        <section className={css.panel}>
          <SectionTitle
            icon={Inbox}
            action={
              <Link className={css.textLink} href="/admin/applications">
                Все заявки <ArrowRight size={15} />
              </Link>
            }
          >
            Ждут ответа
          </SectionTitle>
          <div className={ds.rows}>
            {recent.map((app) => (
              <Link key={app.id} href={"/admin/applications#application-" + app.id}>
                <span className={ds.initial}>{app.name.charAt(0).toUpperCase()}</span>
                <div>
                  <b>{app.name}</b>
                  <CourseBadge course={app.course} />
                </div>
                {!app.notifiedAt && (
                  <span title="Нет отметки об отправке уведомления" className="text-amber-700">
                    <MailWarning size={17} />
                  </span>
                )}
                <time dateTime={app.createdAt.toISOString()}>
                  {app.createdAt.toLocaleDateString("ru-RU", { day: "numeric", month: "short", timeZone: SCHOOL_ZONE })}
                </time>
                <ChevronRight size={16} />
              </Link>
            ))}
            {!recent.length && (
              <p className={ds.caughtUp}>
                <CheckCheck size={21} />
                Все заявки разобраны
              </p>
            )}
          </div>
        </section>
        <section className={css.panel}>
          <SectionTitle
            icon={Layers}
            action={
              <Link className={css.textLink} href="/admin/groups">
                Все потоки <ArrowRight size={15} />
              </Link>
            }
          >
            Потоки
          </SectionTitle>
          <div className={ds.rows}>
            {cohorts.slice(0, 4).map((c) => (
              <Link key={c.id} href={"/admin/groups?cohort=" + c.id}>
                <Image src={courseImage(c.course)} width={64} height={46} alt="" unoptimized />
                <div>
                  <b>{c.name}</b>
                  <p>{COURSE_LIST[c.course].title}</p>
                </div>
                <span className={css.quiet}>
                  <GraduationCap size={14} />
                  {c._count.enrollments}
                </span>
                <ChevronRight size={16} />
              </Link>
            ))}
            {!cohorts.length && (
              <Link href="/admin/groups/new">
                <Plus size={18} />
                Создать первый поток
              </Link>
            )}
          </div>
        </section>
      </div>
      <section className={css.stack} id="library">
        <SectionTitle
          icon={BookOpen}
          action={
            <Link className={css.textLink} href="/admin/analytics">
              <BarChart3 size={17} />
              Аналитика уроков
            </Link>
          }
        >
          Программы курсов
        </SectionTitle>
        <div className={ds.library}>
          {COURSE_KEYS.map((key) => (
            <Link key={key} href={"/admin/preview/" + key + "/1"} prefetch={false}>
              <Image src={courseImage(key)} width={240} height={135} unoptimized alt="" />
              <div>
                <b>{COURSE_LIST[key].title}</b>
                <span>
                  Посмотреть уроки <ArrowRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}
