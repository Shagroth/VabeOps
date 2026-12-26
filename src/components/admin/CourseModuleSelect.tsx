import type { CourseModuleSummary } from "@/content/course-catalog";
import css from "./School.module.css";

export function CourseModuleSelect({
  modules,
  value,
  choose,
}: {
  modules: readonly CourseModuleSummary[];
  value: string;
  choose: (value: string) => void;
}) {
  return (
    <label className={css.field}>
      Содержание
      <select name="courseModuleNumber" value={value} onChange={(e) => choose(e.target.value)}>
        <option value="">Собственные материалы</option>
        {modules.map((m) => (
          <option key={m.number} value={String(m.number)}>
            Модуль 0{m.number} · {m.shortTitle}
          </option>
        ))}
      </select>
      <span className={css.muted}>
        {value
          ? "Участник увидит урок, тренажёр, лабораторию и задание. Твой текст дополнит материалы курса."
          : "Участник увидит только добавленные здесь материалы. Текст можно оформить в Markdown."}
      </span>
    </label>
  );
}
