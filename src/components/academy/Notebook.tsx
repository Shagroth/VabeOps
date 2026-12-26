import Image from "next/image";
import { BookOpenCheck, Download } from "lucide-react";
import { COURSE_LIST, type CourseKey } from "@/content/course-list";
import { exercisePath, notebook, workbookPath } from "@/content/academy/notebook";
import { ExerciseReader } from "./ExerciseReader";
import css from "./Notebook.module.css";

type Props = { course: CourseKey; start?: number; compact?: boolean };

export function Notebook({ course, start = 1, compact = false }: Props) {
  const book = COURSE_LIST[course];
  const cases = notebook(course);
  const pdf = workbookPath(course);
  const reader = (
    <ExerciseReader
      key={course + "-" + start}
      title={book.title}
      pdf={pdf}
      compact={compact}
      initial={start - 1}
      cases={cases.map((row, i) => ({ ...row, image: exercisePath(course, i + 1) }))}
    />
  );
  if (compact) return reader;
  return (
    <section id="notebook" className={css.panel}>
      <div className={css.copy}>
        <span className={css.kicker}>
          <BookOpenCheck size={20} />
          Рабочая тетрадь
        </span>
        <h2>Пять задач для самопроверки</h2>
        <p>
          Реши задачу по рисунку и сравни свой ход мысли с разбором. Начни здесь или распечатай тетрадь. Задачи можно
          решать без регистрации.
        </p>
        <div className={css.actions}>
          {reader}
          <a href={pdf} download className={css.secondary}>
            <Download size={17} />
            PDF · 8 страниц
          </a>
        </div>
      </div>
      <figure className={css.preview}>
        <Image
          alt={cases[0].alt}
          width={1040}
          height={392}
          unoptimized
          src={exercisePath(course, 1)}
          className={css.illustration}
        />
        <figcaption>01 · {cases[0].title}</figcaption>
      </figure>
    </section>
  );
}
