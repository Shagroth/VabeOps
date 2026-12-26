"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  BriefcaseBusiness,
  CircleDashed,
  ClipboardCheck,
  Clock3,
  Columns3,
  Download,
  FileCheck2,
  List,
  LockKeyhole,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";
import type { CourseAccess, OverviewData, WeekRow } from "./dashboard";
import { formatCertificateDate } from "@/lib/certificates";
import { CourseSwitcher } from "./CourseSwitcher";
import { COURSE_LIST, courseImage } from "@/content/course-list";
import { courseLink } from "@/lib/course-navigation";
import css from "./Board.module.css";
import { ClaimCertificate } from "./ClaimCertificate";

const panel = "rounded-[20px] border border-[#e1e6f0] bg-white";
const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-signal px-4 text-[14px] font-semibold text-white hover:bg-sky-deep";
const num = (n: number) => String(n).padStart(2, "0");
const moduleUrl = (w: WeekRow) => "/modules/" + w.id + (w.status ? "#review" : w.position ? "#lesson" : "");
const labels = { ACCEPTED: "Принято", SUBMITTED: "На проверке", NEEDS_REVISION: "Доработать" };

function KiteSky() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 255"
      className="pointer-events-none absolute right-0 bottom-0 h-full w-[52%] max-sm:opacity-15"
      preserveAspectRatio="xMaxYMid slice"
      fill="none"
    >
      <defs>
        <linearGradient id="fold" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#bddcff" />
        </linearGradient>
        <pattern id="stars" width="19" height="19" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill="white" opacity=".35" />
        </pattern>
      </defs>
      <circle cx="265" cy="104" r="130" fill="url(#stars)" />
      {[100, 134, 169].map((r) => (
        <circle key={r} cx="250" cy="126" r={r} stroke="#fff" strokeOpacity=".14" />
      ))}
      <path
        d="M-14 218 Q43 157 97 197 T227 185 T370 134 M37 266 Q141 179 209 222 T388 200"
        stroke="#a8dfff"
        strokeWidth="1"
        opacity=".45"
      />
      <path
        d="M246 119 C213 209 117 138 121 191 C126 235 198 194 146 183 C97 174 85 257 -14 247"
        stroke="#ff775e"
        strokeWidth="3"
      />
      <path d="M165 87 290 31 315 125 203 178Z" fill="url(#fold)" />
      <path d="M290 31 247 106 165 87Z" fill="white" />
      <path d="M315 125 247 106 203 178Z" fill="#88beff" />
      <path d="M247 106 290 31 315 125Z" fill="#daeaff" />
      <path d="m165 87 82 19 68 19m-25-94-87 147" stroke="#fff" strokeWidth="1.4" />
      <path d="m166 167-10-9-2 14 24 2-2-13Z" fill="#ff856f" />
      <path d="m99 60 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z M312 176l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="white" />
    </svg>
  );
}

function LessonCard({ week: w }: { week: WeekRow }) {
  const revision = w.status === "NEEDS_REVISION";
  const Icon = !w.isOpen
    ? LockKeyhole
    : revision
      ? RotateCcw
      : w.status === "SUBMITTED"
        ? Clock3
        : w.status === "ACCEPTED"
          ? CheckCircle2
          : BookOpen;
  const tone = !w.isOpen
    ? "bg-slate-100 text-slate-500"
    : revision
      ? "bg-orange-50 text-[#ad5007]"
      : w.status === "ACCEPTED"
        ? "bg-emerald-50 text-emerald-700"
        : w.status === "SUBMITTED"
          ? "bg-violet-50 text-violet-700"
          : "bg-sky-tint text-signal";
  const state = !w.isOpen
    ? "Закрыт"
    : labels[w.status as keyof typeof labels] || (w.position ? "В процессе" : "Открыт");
  const content = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-slate-500">Модуль {num(w.weekNumber)}</span>
        <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium ${tone}`}>
          <Icon size={13} />
          {state}
        </span>
      </div>
      <h3 className="mt-3 [overflow-wrap:anywhere] text-[16px] leading-snug font-bold tracking-[-.018em]">{w.title}</h3>
      {w.isOpen && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#647087]">
          {(revision && w.feedback) || w.task}
        </p>
      )}
      {w.isOpen && (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[13px] font-medium text-slate-500">
          <span>
            {w.score ||
              (w.status
                ? w.feedbackDate || "Открыть работу"
                : w.position && w.steps
                  ? "Шаг " + w.position + " из " + w.steps
                  : w.steps
                    ? w.steps + " шагов"
                    : "К уроку")}
          </span>
          <ArrowUpRight size={16} className="group-hover:text-signal" />
        </div>
      )}
    </>
  );
  return w.isOpen ? (
    <Link
      href={moduleUrl(w)}
      className={`${panel} group block p-4 transition hover:border-signal hover:shadow-sm focus-visible:ring-2 xl:p-5`}
    >
      {content}
    </Link>
  ) : (
    <div className={`${panel} p-4 text-slate-500 xl:p-5`}>{content}</div>
  );
}

function Board({ course }: { course: CourseAccess }) {
  const illustrated = course.key !== "ENGINEERS";
  const flip = course.key === "RAG_ENGINEERING" || course.key === "DESIGNERS";
  const scale = flip || course.key === "AI_ENGINEERING";
  const [list, setList] = useState(course.key === "FIRST_FLIGHT" || course.key === "DESIGNERS");
  const weeks = course.weeks;
  const todo = weeks
    .filter((w) => !w.status || w.status === "NEEDS_REVISION")
    .sort(
      (a, b) =>
        Number(b.isOpen) - Number(a.isOpen) ||
        Number(b.status === "NEEDS_REVISION") - Number(a.status === "NEEDS_REVISION"),
    );
  const pending = weeks.filter((w) => w.status === "SUBMITTED");
  const done = weeks.filter((w) => w.status === "ACCEPTED");
  const target =
    todo.find((w) => w.isOpen && w.status === "NEEDS_REVISION") ||
    todo.find((w) => w.isOpen && w.position) ||
    todo.find((w) => w.isOpen) ||
    pending.find((w) => w.isOpen);
  const revision = target?.status === "NEEDS_REVISION";
  const waiting = target?.status === "SUBMITTED";
  const percentage = weeks.length ? Math.round((100 * done.length) / weeks.length) : 0;
  const groups = [
    { name: "К выполнению", rows: todo, dot: "bg-signal" },
    { name: "На проверке", rows: pending, dot: "bg-[#9366dc]" },
    { name: "Принято", rows: done, dot: "bg-[#169873]" },
  ];
  return (
    <>
      <div className={css.head + (flip ? " " + css.flip : "")}>
        <section className={css.hero + (illustrated ? " " + css.illustrated : "")}>
          {illustrated ? (
            <div className={css.art}>
              <Image
                src={courseImage(course.key)}
                alt=""
                fill
                sizes="(max-width:640px) 100vw, 460px"
                unoptimized
                loading="eager"
              />
            </div>
          ) : (
            <KiteSky />
          )}
          <div className={css.story}>
            <span className={css.label}>
              <BookOpen size={16} />
              {target
                ? "Модуль " +
                  num(target.weekNumber) +
                  "  ·  " +
                  (revision
                    ? "Доработка"
                    : waiting
                      ? "На проверке"
                      : target.position
                        ? "Продолжить обучение"
                        : "Следующий урок")
                : course.courseTitle}
            </span>
            <h2 className="mt-4 text-[clamp(24px,2.3vw,34px)] leading-[1.13] font-bold tracking-[-.035em]">
              {target?.title || (percentage === 100 ? "Все работы приняты" : "Ожидаем открытия уроков")}
            </h2>
            <p className="mt-2 mb-6 line-clamp-2 text-[14px] leading-relaxed">
              {target
                ? (revision && target.feedback) ||
                  (waiting && "Работа отправлена. Результат появится в разборах.") ||
                  target.task ||
                  course.courseTitle
                : percentage === 100
                  ? course.accepted === 5
                    ? "Забери сертификат и поделись результатом с командой."
                    : "Все доступные задания выполнены. Проверь требования к сертификату."
                  : "Здесь появится ближайший доступный урок."}
            </p>
            <Link
              href={
                target
                  ? moduleUrl(target)
                  : courseLink(percentage === 100 ? "/?view=certificates" : "/modules", course.id)
              }
            >
              {revision
                ? "К доработке"
                : waiting
                  ? "Посмотреть работу"
                  : target
                    ? target.position
                      ? "Продолжить урок"
                      : "Начать урок"
                    : percentage === 100
                      ? "Сертификаты"
                      : "Мои уроки"}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <section className={css.progress}>
          <h2 className="text-[17px] font-bold tracking-tight">Прогресс курса</h2>
          {scale ? (
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <strong className="text-[32px] tracking-tight">{percentage}%</strong>
                <p className="text-sm text-slate-600">
                  Принято {done.length} из {weeks.length}
                </p>
              </div>
              <div className={css.scale} aria-hidden="true">
                {weeks.map((w) => (
                  <i key={w.id} data-state={w.status || "OPEN"} />
                ))}
              </div>
              <p className="text-sm text-slate-600">На проверке · {pending.length}</p>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <div className="relative grid size-[96px] shrink-0 place-items-center">
                <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="43" fill="none" stroke="#edf1f9" strokeWidth="9" />
                  {percentage > 0 && (
                    <circle
                      cx="50"
                      cy="50"
                      r="43"
                      fill="none"
                      stroke="var(--signal)"
                      strokeLinecap="round"
                      strokeWidth="9"
                      pathLength="100"
                      strokeDasharray={percentage + " 100"}
                    />
                  )}
                </svg>
                <strong className="text-[22px] tracking-tight">{percentage}%</strong>
              </div>
              <div>
                <strong className="text-[22px] tracking-tight">
                  {done.length} из {weeks.length}
                </strong>
                <p className="text-sm text-slate-600">работ принято</p>
              </div>
            </div>
          )}
          <Link
            href={courseLink("/?view=certificates", course.id)}
            className="flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-medium text-signal"
          >
            <Award size={18} />
            Мои сертификаты <ArrowRight className="ml-auto" size={16} />
          </Link>
        </section>
      </div>
      {illustrated && (
        <Link className={css.project} href={courseLink("/modules", course.id)}>
          <BriefcaseBusiness size={22} />
          <span>
            <b>Проект курса</b>
            {COURSE_LIST[course.key].project}
          </span>
          <ArrowRight className="ml-auto" size={18} />
        </Link>
      )}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[23px] font-bold tracking-[-.03em]">Практика</h2>
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 text-[13px] font-medium">
            {[
              { name: "Доска", Icon: Columns3 },
              { name: "Список", Icon: List },
            ].map(({ name, Icon }, i) => (
              <button
                type="button"
                key={name}
                aria-pressed={list === !!i}
                onClick={() => setList(!!i)}
                className="flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-slate-600 aria-pressed:bg-sky-tint aria-pressed:text-signal"
              >
                <Icon size={15} />
                {name}
              </button>
            ))}
          </div>
        </div>
        {list ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {weeks.map((w) => (
              <LessonCard key={w.id} week={w} />
            ))}
            {!weeks.length && <p>В этом потоке пока нет уроков.</p>}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {groups.map((g) => (
              <section key={g.name} className="flex min-w-0 flex-col gap-3">
                <h3 className="flex items-center gap-2 px-1 text-[14px] font-semibold">
                  <span className={`size-2 rounded-full ${g.dot}`} />
                  {g.name}{" "}
                  <span className="rounded-md bg-[#e7ecf4] px-2 py-0.5 text-xs text-slate-600">{g.rows.length}</span>
                </h3>
                {g.rows.map((w) => (
                  <LessonCard key={w.id} week={w} />
                ))}
                {!g.rows.length && (
                  <div className="flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 text-sm text-slate-500">
                    <CircleDashed size={16} />
                    {g.name === "К выполнению"
                      ? "Нет заданий"
                      : g.name === "Принято"
                        ? "Пока нет принятых работ"
                        : "Нет работ на проверке"}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}
      </section>
      {course.hasPortfolio && (
        <section className={panel + " flex flex-wrap items-center justify-between gap-x-5 gap-y-3 p-5"}>
          <div className="min-w-0 flex-1 basis-72">
            <h2 className="font-bold tracking-tight">Моё портфолио</h2>
            <p className="mt-1 max-w-[66ch] text-sm leading-relaxed text-slate-600">
              В файле будут твои принятые работы из открытых модулей этого курса. Проверь текст и ссылки перед тем, как
              делиться.
            </p>
          </div>
          <a className={action} href={"/api/portfolio/" + course.id} download>
            <Download size={17} />
            Скачать работы .md
          </a>
        </section>
      )}
    </>
  );
}

export function StudyBoard({ data }: { data: OverviewData }) {
  const { courses, view = "overview", certificates = [] } = data;
  const id = data.initialId;
  const course = courses.find((c) => c.id === id) || courses[0];
  const session = course?.session || (course?.session === undefined ? data.nextSession : null);
  const reviews = course?.weeks.filter((w) => w.isOpen && w.status) || [];
  const isCert = view === "certificates";
  return (
    <div className="[overflow-wrap:anywhere] flex flex-col gap-7 sm:gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[clamp(28px,3vw,36px)] leading-tight font-bold tracking-[-.04em]">
          {isCert ? "Мои сертификаты" : view === "feedback" ? "Разборы работ" : "Моя доска"}
        </h1>
        {!isCert && course && <CourseSwitcher courses={courses} current={course.id} feedback={view === "feedback"} />}
      </div>
      {isCert && (
        <>
          {certificates.map((c) => (
            <article key={c.id} className={panel + " flex flex-wrap items-center gap-5 p-6"}>
              <Award size={42} className="text-signal" />
              <div className="mr-auto">
                <h2 className="text-xl font-bold">{c.courseTitle}</h2>
                <p className="text-sm text-slate-500">Выдан {formatCertificateDate(c.issuedAt)}</p>
              </div>
              <Link className="text-sm font-semibold text-signal" href={"/verify/" + c.id}>
                Проверка для HR ↗
              </Link>
              <a className={action} href={"/api/certificates/" + c.id} download>
                <Download size={16} />
                Скачать PDF
              </a>
            </article>
          ))}
          {courses
            .filter((c) => !certificates.some((x) => x.cohortId === c.id))
            .map((c) => (
              <article data-academy={COURSE_LIST[c.key].art} key={c.id} className={panel + " p-6"}>
                <h2 className="text-xl font-bold">
                  {c.courseTitle} · {c.cohortName}
                </h2>
                <p className="my-3 text-[15px] text-slate-600">
                  Принято {c.accepted ?? 0} из 5 обязательных работ. Сертификат содержит имя, название курса и QR-код
                  для проверки.
                </p>
                {c.accepted === 5 ? (
                  <ClaimCertificate cohortId={c.id} name={data.name || ""} />
                ) : (
                  <Link href={courseLink("/modules", c.id)} className="text-sm font-semibold text-signal">
                    Перейти к урокам →
                  </Link>
                )}
              </article>
            ))}
          {!certificates.length && !courses.length && (
            <p>После зачисления здесь появится прогресс по обязательным работам.</p>
          )}
        </>
      )}
      {view === "overview" && course && <Board key={course.id} course={course} />}
      {view === "feedback" &&
        (reviews.length ? (
          reviews.map((w) => (
            <Link key={w.id} href={moduleUrl(w)} className={panel + " block p-6 hover:border-signal"}>
              <span className="flex items-center gap-2 text-sm font-medium text-signal">
                <ClipboardCheck size={16} />
                {labels[w.status as keyof typeof labels]} · {w.agent ? "ИИ-разбор" : "Практика"}{" "}
                {w.score && " · " + w.score}
              </span>
              <h2 className="my-2 text-xl font-bold">{w.title}</h2>
              <p className="whitespace-pre-line text-slate-600">
                {w.feedback || (w.status === "SUBMITTED" ? "Работа в очереди на проверку." : "Открыть работу →")}
              </p>
            </Link>
          ))
        ) : (
          <p>Здесь появятся комментарии и баллы после первой сдачи.</p>
        ))}
      {view === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {session && (
            <a className={panel + " flex items-center gap-3 p-5"} href={session.link}>
              <CalendarDays className="text-signal" />
              {session.label} · {session.when}
            </a>
          )}
          <Link
            className={panel + " flex items-center gap-3 p-5 font-semibold"}
            href={courseLink("/?view=feedback", course?.id)}
          >
            <MessageSquareText size={20} className="text-signal" />
            Разборы работ
            <ArrowRight size={16} className="ml-auto" />
          </Link>
          <Link
            className={panel + " flex items-center gap-3 p-5 font-semibold"}
            href={courseLink("/stream", course?.id)}
          >
            <FileCheck2 size={20} className="text-signal" />
            {data.needsName ? "Заполнить профиль" : "Встречи и обсуждения"}
            <ArrowRight size={16} className="ml-auto" />
          </Link>
        </div>
      )}
    </div>
  );
}
