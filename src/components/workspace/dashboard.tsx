import Link from "next/link";
import type { ReactNode } from "react";

import { CourseCard } from "@/components/cards/CourseCard";
import { COURSE_LIST, type CourseKey } from "@/content/course-list";
import type { MiniCourse } from "@/content/courses";
import type { NextStep } from "@/lib/next-step";
import { StudyBoard } from "./StudyBoard";

/**
 * Presentational pieces of the participant workspace overview and program
 * pages. They take plain data, so the dev-only /preview pages render the
 * same UI from fixtures without a database.
 */

export type WeekRow = {
  id: string;
  weekNumber: number;
  title: string;
  isOpen: boolean;
  /** Submission status of the current participant, if they have submitted. */
  status?: string | null;
  steps?: number;
  position?: number;
  task?: string;
  feedback?: string;
  feedbackDate?: string;
  score?: string;
  agent?: boolean;
};

export type CourseAccess = {
  /** Cohort id: one card per cohort the participant is enrolled in. */
  id: string;
  key: CourseKey;
  courseTitle: string;
  cohortName: string;
  weeks: WeekRow[];
  accepted?: number;
  hasPortfolio?: boolean;
  session?: { label: string; when: string; link: string } | null;
};

const LABEL = "font-mono text-[13px] uppercase tracking-[0.08em] text-graphite-muted";
const PILL = "kg-btn inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-semibold";

function Arrow() {
  return (
    <span aria-hidden="true" className="kg-arrow">
      →
    </span>
  );
}

export function DashboardHeader({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <header>
      <span className={LABEL}>{eyebrow}</span>
      <h1 className="mt-3 text-[clamp(32px,4vw,48px)] font-extrabold leading-none tracking-[-0.035em]">{title}</h1>
      {lead && <p className="mt-4 max-w-[38em] text-[17px] leading-relaxed text-graphite-soft">{lead}</p>}
    </header>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
      <h2 className="text-[26px] font-extrabold leading-none tracking-[-0.03em]">{children}</h2>
      {action && (
        <Link href={action.href} className="kg-link text-[15px] font-semibold">
          {action.label} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}

/** Shown to a signed-in person who is not in any cohort yet. */
export function NoCohortCard({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="grid gap-8 rounded-[28px] bg-sky-tint p-7 sm:p-9 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
      <div>
        <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-sky-deep">KiteGrip</span>
        <h2 className="mt-3 text-[clamp(26px,3vw,36px)] font-extrabold leading-[1.05] tracking-[-0.03em]">
          Выбери курс, с которого начнёшь
        </h2>
        <p className="mt-4 max-w-[36em] leading-relaxed text-graphite-soft">
          Первые два модуля доступны без заявки. После зачисления здесь появятся уроки, доска заданий и разборы работ.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Link href="/apply" className={`${PILL} bg-signal text-signal-ink hover:bg-sky-deep`}>
          Подать заявку <Arrow />
        </Link>
        <Link href="/learn" className={`${PILL} border-[1.5px] border-graphite hover:bg-ink hover:text-ink-foreground`}>
          Посмотреть все курсы
        </Link>
        {isAdmin && (
          <Link href="/admin" className={`${PILL} bg-ink text-ink-foreground hover:bg-signal`}>
            Управлять школой
          </Link>
        )}
      </div>
    </div>
  );
}

/** Free mini-courses are open to every signed-in person, enrolled or not. */
export function MiniCoursesSection({ courses }: { courses: MiniCourse[] }) {
  return (
    <section>
      <SectionTitle action={{ href: "/courses", label: "Все мини-курсы" }}>Бесплатные мини-курсы</SectionTitle>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.slug} course={course} />
        ))}
      </div>
    </section>
  );
}

export function LiveSessionCard({ label, when, link }: { label: string; when: string; link: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-ink p-6 text-ink-foreground sm:px-8">
      <div>
        <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-system">Ближайший созвон</span>
        <p className="mt-2 text-[22px] font-bold leading-snug tracking-[-0.015em]">
          {label} · {when}
        </p>
      </div>
      <a
        href={link}
        className="kg-btn inline-flex min-h-12 items-center gap-2 rounded-full bg-paper px-6 font-semibold text-ink hover:bg-signal hover:text-signal-ink"
      >
        Присоединиться <Arrow />
      </a>
    </div>
  );
}

export function NoticeLink({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="kg-btn flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-hairline-strong bg-white p-6 hover:border-graphite"
    >
      <span className="max-w-[44em]">
        <span className="font-bold">{title}</span> <span className="text-graphite-soft">{children}</span>
      </span>
      <Arrow />
    </Link>
  );
}

export function JournalTeaser({ href, title, dek }: { href: string; title: string; dek: string }) {
  return (
    <Link href={href} className="card-hover block rounded-[24px] border border-hairline bg-white p-6">
      <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-copper">Из журнала</span>
      <p className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.015em]">{title}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-graphite-soft">{dek}</p>
    </Link>
  );
}

export type OverviewData = {
  courses: CourseAccess[];
  view?: "overview" | "feedback" | "certificates";
  name?: string;
  pending?: CourseKey[];
  requested?: CourseKey;
  initialId?: string;
  certificates?: { id: string; cohortId?: string; courseTitle: string; issuedAt: Date }[];
  nextStep: NextStep | null;
  needsName: boolean;
  nextSession: { label: string; when: string; link: string } | null;
  miniCourses: MiniCourse[];
  journal: { href: string; title: string; dek: string };
  isAdmin: boolean;
};

function Requests({ data }: { data: OverviewData }) {
  const { pending = [], requested } = data;
  const key = requested ?? pending[0];
  if (!key) return null;
  const others = pending.filter((k) => k !== key);
  const course = COURSE_LIST[key];
  const waiting = pending.includes(key);
  return (
    <section
      key={key}
      data-academy={course.art}
      className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-[var(--frame)] bg-[var(--surface)] px-5 py-4"
    >
      <div className="mr-auto min-w-0">
        <h2 className="text-lg font-bold tracking-tight">{course.title}</h2>
        <p className="mt-1 text-sm text-slate-700">
          {waiting
            ? "Заявка на рассмотрении. После зачисления пришлём ссылку для входа."
            : "У этой учётной записи пока нет доступа к курсу. Первые два модуля уже открыты."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-signal">
        <Link className="kg-link inline-flex min-h-11 items-center" href={course.path}>
          Открытые уроки →
        </Link>
        {!waiting && (
          <Link
            className="inline-flex min-h-11 items-center rounded-xl bg-signal px-4 text-white hover:bg-sky-deep"
            href={"/apply?course=" + key}
          >
            Подать заявку
          </Link>
        )}
      </div>
      {others.length > 0 && (
        <details className="w-full border-t border-[var(--frame)] pt-1 text-sm">
          <summary className="cursor-pointer py-3 font-semibold">Ещё на рассмотрении · {others.length}</summary>
          <ul className="divide-y divide-[var(--frame)]">
            {others.map((k) => (
              <li key={k}>
                <Link
                  className="flex min-h-11 items-center justify-between gap-2 font-medium text-signal hover:underline"
                  href={COURSE_LIST[k].path}
                >
                  {COURSE_LIST[k].title}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** The whole overview page body, for a participant with or without a cohort. */
export function WorkspaceOverview({ data }: { data: OverviewData }) {
  const showRequests = (data.view ?? "overview") === "overview" && (data.requested || data.pending?.length);
  if (data.courses.length || data.view === "certificates")
    return showRequests ? (
      <div className="flex flex-col gap-6">
        <Requests data={data} />
        <StudyBoard data={data} />
      </div>
    ) : (
      <StudyBoard data={data} />
    );
  return (
    <div className="mx-auto flex max-w-[1060px] flex-col gap-8">
      <DashboardHeader eyebrow="Личный кабинет" title="Добро пожаловать в KiteGrip" />
      {showRequests ? <Requests data={data} /> : <NoCohortCard isAdmin={data.isAdmin} />}
      {data.isAdmin && (
        <Link className="kg-link" href="/admin">
          Управление школой →
        </Link>
      )}
      <MiniCoursesSection courses={data.miniCourses} />
      <JournalTeaser {...data.journal} />
    </div>
  );
}
