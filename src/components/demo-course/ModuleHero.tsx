import { Notebook } from "@/components/academy/Notebook";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, BookOpen, ChevronLeft, ChevronRight, Clock3, NotebookPen } from "lucide-react";
import { courseImage, COURSE_LIST, type CourseKey } from "@/content/course-list";
import { formatMinutes } from "@/content/demo-course-program";

type Props = {
  courseKey: CourseKey;
  number: number;
  eyebrow: string;
  title: string;
  dek: string;
  result: string;
  guidedMinutes: [number, number];
  practiceMinutes: [number, number];
  mode: "public" | "locked" | "workspace";
  overviewHref: string;
  overviewLabel: string;
  prevHref: string | null;
  nextHref: string | null;
};

export function ModuleHero(props: Props) {
  const {
    number,
    courseKey,
    eyebrow,
    title,
    dek,
    result,
    guidedMinutes,
    practiceMinutes,
    mode,
    overviewHref,
    overviewLabel,
    prevHref,
    nextHref,
  } = props;
  const privatePage = mode === "workspace";
  const locked = mode === "locked";
  const pill =
    "inline-flex min-h-10 min-w-14 items-center justify-center gap-1 rounded-xl border border-hairline-strong bg-white px-3 text-sm font-semibold hover:border-signal hover:text-signal";
  return (
    <section className={privatePage ? "bg-white" : "bg-paper"}>
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <nav aria-label="Навигация по программе" className="flex flex-wrap items-center justify-between gap-3 pt-5">
          <Link
            href={overviewHref}
            className="kg-link inline-flex min-h-10 items-center text-[15px] font-semibold text-signal"
          >
            {overviewLabel}
          </Link>
          <div className="flex gap-2">
            {prevHref && (
              <Link href={prevHref} prefetch={false} aria-label={`Предыдущий модуль, 0${number - 1}`} className={pill}>
                <ChevronLeft size={15} />0{number - 1}
              </Link>
            )}
            {nextHref && (
              <Link href={nextHref} prefetch={false} aria-label={`Следующий модуль, 0${number + 1}`} className={pill}>
                0{number + 1}
                <ChevronRight size={15} />
              </Link>
            )}
          </div>
        </nav>
        <div
          className={
            "grid min-w-0 items-center gap-7 pb-9 pt-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-11 " +
            (privatePage ? "" : "lg:pb-12 lg:pt-10")
          }
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm text-graphite-muted">
              <span className="rounded-full bg-sky-tint px-3 py-1.5 font-semibold text-sky-deep">
                {privatePage ? "В кабинете" : locked ? "Для участников" : "Без регистрации"}
              </span>
              <span>{eyebrow}</span>
            </div>
            <h1
              className={
                "mt-4 max-w-[28ch] font-extrabold leading-[1.06] tracking-[-0.04em] " +
                (privatePage ? "text-[clamp(30px,3vw,44px)]" : "text-[clamp(33px,4.2vw,58px)]")
              }
            >
              {title}
            </h1>
            <p className="mt-5 max-w-[55ch] text-[17px] leading-relaxed text-graphite-soft">{dek}</p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-graphite-muted">
              <span className="flex items-center gap-2">
                <Clock3 size={16} />
                {formatMinutes(guidedMinutes)} на уроки
              </span>
              <span className="flex items-center gap-2">
                <NotebookPen size={16} />
                {formatMinutes(practiceMinutes)} на практику
              </span>
            </div>
            {!locked && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href="#lesson"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-signal px-5 text-[15px] font-semibold text-white hover:bg-sky-deep"
                >
                  <BookOpen size={17} />К уроку
                </a>
                <a
                  href="#homework"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-hairline-strong bg-white px-5 text-[15px] font-semibold text-graphite hover:border-signal"
                >
                  Домашняя работа <ArrowDown size={15} />
                </a>
              </div>
            )}
          </div>
          <aside aria-label="Результат модуля" className="min-w-0 overflow-hidden rounded-[22px] bg-sky-tint">
            <Image
              src={courseImage(courseKey)}
              width={1672}
              height={941}
              sizes="(max-width:1023px) 90vw, 445px"
              alt={COURSE_LIST[courseKey].illustration}
              className={privatePage ? "hidden h-auto w-full lg:block" : "h-auto w-full"}
              loading="eager"
            />
            <div className="p-5 sm:p-6">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-sky-deep">Результат модуля</span>
              <p className="mt-2 text-lg font-bold leading-snug tracking-tight first-letter:uppercase">{result}</p>
              {!locked && <Notebook course={courseKey} start={number} compact />}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
