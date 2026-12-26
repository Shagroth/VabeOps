import { workbookPath } from "@/content/academy/notebook";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, BookOpen, Check, ChevronDown, Clock3, Download, FileText, LockKeyhole } from "lucide-react";
import { COURSE_LIST, courseImage, type CourseKey } from "@/content/course-list";
import { getCourse } from "@/content/course-catalog";
import { courseLink } from "@/lib/course-navigation";
import { SubmissionStatusBadge } from "@/components/SubmissionStatusBadge";

type Row = {
  id: string;
  weekNumber: number;
  courseModuleNumber: number | null;
  title: string;
  isOpen: boolean;
  status?: string;
  position?: number;
};

export function Program({ course, id, rows }: { course: CourseKey; id: string; rows: Row[] }) {
  const info = COURSE_LIST[course];
  const track = getCourse(course);
  return (
    <div className="grid items-start gap-6 [overflow-wrap:anywhere] xl:grid-cols-[minmax(0,1fr)_290px]">
      <aside className="min-w-0 overflow-hidden rounded-[22px] border border-[var(--frame)] bg-white xl:sticky xl:top-6 xl:col-start-2">
        <div className="grid items-center sm:grid-cols-[minmax(200px,34%)_1fr] xl:block">
          <Image
            src={courseImage(course)}
            width={800}
            height={450}
            unoptimized
            loading="eager"
            alt=""
            className="size-full max-h-[220px] object-cover"
          />
          <div className="p-5">
            <h2 className="text-xl font-bold tracking-tight">{info.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite-soft">{info.project}</p>
            <p className="mt-4 text-sm font-medium">
              Открыто модулей · {rows.filter((m) => m.isOpen).length} из {rows.length}
            </p>
            <a
              href={workbookPath(course)}
              download
              className="mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-sky-tint px-3 py-2 text-sm font-semibold text-sky-deep hover:underline"
            >
              <Download size={17} /> Рабочая тетрадь · PDF
            </a>
            <Link
              href={courseLink("/?view=certificates", id)}
              className="mt-4 flex items-center gap-2 border-t border-hairline pt-4 text-sm font-semibold text-signal hover:underline"
            >
              <Award size={18} /> Мои сертификаты <ArrowRight size={15} className="ml-auto" />
            </Link>
          </div>
        </div>
      </aside>
      <ol className="flex min-w-0 flex-col gap-4 xl:col-start-1 xl:row-start-1">
        {!rows.length && (
          <li className="rounded-2xl bg-white p-6">Поток создан. Здесь появятся модули после добавления программы.</li>
        )}
        {rows.map((row) => {
          const unit = row.isOpen ? track.getContent(row.courseModuleNumber) : null;
          const step = row.position;
          const result =
            row.status === "NEEDS_REVISION"
              ? "Доработать"
              : row.status
                ? "Открыть работу"
                : step !== undefined
                  ? "Продолжить"
                  : "Начать";
          const path = "/modules/" + row.id + (row.status ? "#review" : step !== undefined ? "#lesson" : "");
          return (
            <li key={row.id} className="min-w-0 rounded-[20px] border border-hairline bg-white p-5 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-signal">
                  <span className="grid size-8 place-items-center rounded-xl bg-sky-tint">
                    {!row.isOpen ? (
                      <LockKeyhole size={15} />
                    ) : row.status === "ACCEPTED" ? (
                      <Check size={18} />
                    ) : (
                      <BookOpen size={16} />
                    )}
                  </span>
                  Модуль {String(row.weekNumber).padStart(2, "0")}
                </div>
                {!row.isOpen ? (
                  <span className="text-sm text-graphite-muted">Пока закрыт</span>
                ) : row.status ? (
                  <SubmissionStatusBadge status={row.status} />
                ) : (
                  unit &&
                  step !== undefined && (
                    <span className="text-sm text-graphite-muted">
                      Шаг {step + 1} из {unit.prototype.steps.length}
                    </span>
                  )
                )}
              </div>
              <h2 className="text-[21px] leading-tight font-bold tracking-[-.03em]">
                {row.isOpen ? (
                  <Link href={path} className="hover:text-signal">
                    {row.title}
                  </Link>
                ) : (
                  row.title
                )}
              </h2>
              {unit && (
                <>
                  <p className="mt-2 text-[15px] leading-relaxed text-graphite-soft">{unit.summary.result}</p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-graphite-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 size={15} />
                      {unit.summary.guidedMinutes.join("–")} мин на урок
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileText size={15} />
                      {unit.summary.practiceMinutes.join("–")} мин на практику
                    </span>
                  </div>
                </>
              )}
              {row.isOpen && (
                <div className="mt-4 flex flex-wrap items-start justify-between gap-3 border-t border-hairline pt-3">
                  {unit && (
                    <details className="group min-w-0 flex-1 basis-44">
                      <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm font-semibold hover:text-signal">
                        Содержание <ChevronDown size={15} className="group-open:rotate-180" />
                      </summary>
                      <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-graphite-soft">
                        {unit.prototype.steps.map((s) => (
                          <li key={s.id}>{s.title}</li>
                        ))}
                      </ol>
                    </details>
                  )}
                  <Link
                    href={path}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-sky-tint px-4 text-sm font-semibold text-sky-deep hover:bg-signal hover:text-white"
                  >
                    {result} <ArrowRight size={16} />
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
