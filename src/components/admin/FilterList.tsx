"use client";

import { type ReactNode, useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { COURSE_LIST, type CourseKey } from "@/content/course-list";
import css from "./School.module.css";

type Row = {
  id: string;
  text: string;
  course: CourseKey;
  tags: string[];
  group?: { id: string; name: string };
  content: ReactNode;
};
const normalize = (text: string) => text.trim().toLocaleLowerCase("ru-RU").replaceAll("ё", "е");

export function FilterList({
  rows,
  states,
  initial,
  course: initialCourse,
  group: initialGroup,
  hint,
}: {
  rows: Row[];
  states: [string, string][];
  initial?: string;
  course?: string;
  group?: string;
  hint: string;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(states.some(([id]) => id === initial) ? initial : "");
  const [course, setCourse] = useState(rows.some((row) => row.course === initialCourse) ? initialCourse : "");
  const [group, setGroup] = useState(rows.some((row) => row.group?.id === initialGroup) ? initialGroup : "");
  const words = normalize(useDeferredValue(search)).split(/\s+/);
  const courses = [...new Set(rows.map((row) => row.course))];
  const groups = new Map(
    rows
      .filter((row) => row.group && (!course || row.course === course))
      .map((row) => [row.group!.id, row.group!.name]),
  );
  const subset = rows.filter(
    (row) =>
      (!course || row.course === course) &&
      (!group || row.group?.id === group) &&
      words.every((word) =>
        normalize([row.text, COURSE_LIST[row.course].title, row.group?.name].join(" ")).includes(word),
      ),
  );
  const visible = subset.filter((row) => !status || row.tags.includes(status));
  return (
    <div className={css.stack}>
      <div className={css.filter}>
        <label className={css.search}>
          <Search size={17} />
          <input
            type="search"
            aria-label={hint}
            placeholder={hint}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
        </label>
        {courses.length > 1 && (
          <select
            aria-label="Фильтр по курсу"
            value={course}
            onChange={(e) => {
              setCourse(e.target.value);
              setGroup("");
            }}
          >
            <option value="">Все курсы</option>
            {courses.map((key) => (
              <option key={key} value={key}>
                {COURSE_LIST[key].title}
              </option>
            ))}
          </select>
        )}
        {(groups.size > 1 || group) && (
          <select aria-label="Фильтр по потоку" value={group} onChange={(e) => setGroup(e.target.value)}>
            <option value="">Все потоки</option>
            {[...groups].map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className={css.line}>
        <div className={css.tabbar} role="group" aria-label="Отбор записей">
          {[["", "Все"], ...states].map(([id, label]) => (
            <button type="button" key={id} aria-pressed={status === id} onClick={() => setStatus(id)}>
              {label} <span>{id ? subset.filter((row) => row.tags.includes(id)).length : subset.length}</span>
            </button>
          ))}
        </div>
        <p className={css.muted} aria-live="polite">
          Показано {visible.length} из {rows.length}
        </p>
      </div>
      <ul className={css.filterList}>
        {rows.map((row) => (
          <li key={row.id} id={row.id} hidden={!visible.includes(row)}>
            {row.content}
          </li>
        ))}
        {!visible.length && (
          <li className={css.empty}>
            По этим условиям ничего не найдено
            <button
              type="button"
              className={css.secondary}
              onClick={() => {
                setSearch("");
                setStatus("");
                setCourse("");
                setGroup("");
              }}
            >
              Сбросить фильтры
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
