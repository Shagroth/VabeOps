"use client";

import { useActionState, useState } from "react";
import ReactMarkdown from "react-markdown";
import { FilePenLine, Save } from "lucide-react";
import { saveModule } from "@/app/admin/actions";
import type { CourseModuleSummary } from "@/content/course-catalog";
import { CourseModuleSelect } from "./CourseModuleSelect";
import { Note, SectionTitle } from "./SchoolUI";
import { Submit } from "./AdminControls";
import css from "./School.module.css";

type Editable = {
  id?: string;
  cohortId: string;
  weekNumber: number;
  title?: string;
  courseModuleNumber?: number | null;
  isOpen?: boolean;
  videoKey?: string | null;
  notesMd?: string;
  assignmentMd?: string;
  conditionsChangedMd?: string | null;
};

function TextEditor({ name, label, saved, rows }: { name: string; label: string; saved: string; rows: number }) {
  const [text, setText] = useState(saved);
  return (
    <div className={css.stack}>
      <label className={css.field}>
        {label}
        <textarea name={name} value={text} onChange={(e) => setText(e.target.value)} rows={rows} />
      </label>
      {text.trim() && (
        <details className={css.details}>
          <summary>Показать форматирование</summary>
          <div className={css.flat + " prose prose-sm max-w-full"}>
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        </details>
      )}
    </div>
  );
}

export function ModuleEditor({ initial, modules }: { initial: Editable; modules: readonly CourseModuleSummary[] }) {
  const [error, action] = useActionState(saveModule.bind(null, initial.id ?? null), "");
  const [title, setTitle] = useState(initial.title ?? "");
  const [number, setNumber] = useState(String(initial.weekNumber));
  const [show, setShow] = useState(initial.isOpen ?? true);
  const [linked, link] = useState(String(initial.courseModuleNumber ?? ""));
  const [video, setVideo] = useState(initial.videoKey ?? "");
  return (
    <form action={action} className={css.stack}>
      <input type="hidden" name="cohortId" value={initial.cohortId} />
      <div className={css.fields}>
        <label className={css.field + " sm:max-w-[150px]"}>
          Номер в потоке
          <input
            type="number"
            name="weekNumber"
            min={1}
            required
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
        </label>
        <label className={css.field + " " + css.grow}>
          Название
          <input name="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
      </div>
      <CourseModuleSelect
        modules={modules}
        value={linked}
        choose={(value) => {
          link(value);
          if (!title.trim()) setTitle(modules.find((m) => String(m.number) === value)?.shortTitle ?? "");
        }}
      />
      <label className={css.tight + " text-sm font-medium"}>
        <input type="checkbox" name="isOpen" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Открыт для участников
      </label>
      <div className={css.rule + " " + css.stack}>
        <SectionTitle icon={FilePenLine}>Материалы автора</SectionTitle>
        <label className={css.field}>
          Ключ видео в R2
          <input
            name="videoKey"
            value={video}
            placeholder="Например, cohort-1/week-1.mp4"
            onChange={(e) => setVideo(e.target.value)}
          />
        </label>
        <TextEditor name="notesMd" label="Конспект в Markdown" saved={initial.notesMd ?? ""} rows={5} />
        <TextEditor name="assignmentMd" label="Задание в Markdown" saved={initial.assignmentMd ?? ""} rows={4} />
        <TextEditor
          name="conditionsChangedMd"
          label="Дополнительное условие для разбора решения"
          saved={initial.conditionsChangedMd ?? ""}
          rows={2}
        />
      </div>
      {error && <Note warn>{error}</Note>}
      <Submit>
        <Save size={16} />
        {initial.id ? "Сохранить модуль" : "Создать модуль"}
      </Submit>
    </form>
  );
}
