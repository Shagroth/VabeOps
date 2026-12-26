"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Download, HelpCircle, Minus, NotebookPen, Plus, X } from "lucide-react";
import type { PracticeCase } from "@/content/academy/notebook";
import { LessonFile } from "./LessonFiles";
import css from "./Notebook.module.css";

type Props = {
  title: string;
  pdf: string;
  initial: number;
  cases: (PracticeCase & { image: string })[];
  compact: boolean;
};

export function ExerciseReader({ title, pdf, initial, cases, compact }: Props) {
  const [show, setShow] = useState(false);
  const [index, setIndex] = useState(initial);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [zoom, setZoom] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const solution = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const answerId = useId();
  const current = cases[index];
  const hasAnswers = Object.values(answers).some((v) => v.trim());

  useEffect(() => {
    if (!show) return;
    const dialog = box.current;
    if (!dialog?.open) dialog?.showModal();
    heading.current?.focus({ preventScroll: true });
    dialog?.scrollTo({ top: 0 });
  }, [show, index]);

  useEffect(() => {
    if (show && revealed) solution.current?.scrollIntoView({ block: "nearest" });
  }, [show, revealed]);

  function select(next: number) {
    setRevealed(false);
    setZoom(false);
    setIndex(next);
  }
  function file() {
    const notes = cases.flatMap((ex, i) =>
      answers[i]?.trim()
        ? [
            "## " + (i + 1) + ". " + ex.title,
            ex.lead,
            ex.alt,
            ex.ask,
            "Мой ответ",
            answers[i].trim(),
            "Для следующей попытки",
            ex.follow,
          ]
        : [],
    );
    return ["# " + title + " · Рабочая тетрадь", ...notes].join("\n\n") + "\n";
  }

  return (
    <>
      <button
        type="button"
        className={compact ? css.shortcut : css.primary}
        aria-haspopup="dialog"
        onClick={() => setShow(true)}
      >
        {compact ? (
          <>
            <NotebookPen size={17} />
            Задача для самопроверки
          </>
        ) : (
          <>
            <BookOpen size={18} />
            Открыть тетрадь
          </>
        )}
      </button>
      {show && (
        <dialog ref={box} className={css.dialog} aria-labelledby={titleId} onClose={() => setShow(false)}>
          <div className={css.top}>
            <span>{title}</span>
            <button
              type="button"
              aria-label="Закрыть тетрадь"
              className={css.icon}
              onClick={() => box.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          <div className={css.body}>
            <div className={css.row}>
              <span className={css.eyebrow}>
                Задача 0{index + 1} / 0{cases.length} · {current.topic}
              </span>
              <div className={css.pager}>
                <button
                  type="button"
                  onClick={() => select(index - 1)}
                  aria-label="Предыдущая задача"
                  className={css.icon}
                  disabled={index === 0}
                >
                  <ChevronLeft size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => select(index + 1)}
                  aria-label="Следующая задача"
                  className={css.icon}
                  disabled={index === cases.length - 1}
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
            <h2 id={titleId} tabIndex={-1} ref={heading}>
              {current.title}
            </h2>
            <p>{current.lead}</p>
            <div
              key={current.image}
              className={css.figure}
              data-enlarged={zoom}
              tabIndex={zoom ? 0 : undefined}
              role="region"
              aria-label="Иллюстрация к заданию"
            >
              <Image
                alt={current.alt}
                width={1040}
                height={392}
                unoptimized
                loading="eager"
                src={current.image}
                className={css.illustration}
              />
            </div>
            <div className={css.tools} key={current.title}>
              <details>
                <summary>Данные текстом</summary>
                <p>{current.alt}</p>
              </details>
              <button type="button" aria-pressed={zoom} onClick={() => setZoom((v) => !v)} className={css.zoom}>
                {zoom ? (
                  <>
                    <Minus size={15} />
                    Уменьшить
                  </>
                ) : (
                  <>
                    <Plus size={15} />
                    Увеличить
                  </>
                )}
              </button>
            </div>
            <p className={css.question}>{current.ask}</p>
            <details key={index} className={css.tip}>
              <summary>
                <HelpCircle size={16} />
                Подсказка
              </summary>
              <p>{current.tip}</p>
            </details>
            <label className={css.field}>
              Мой ответ
              <textarea
                rows={3}
                maxLength={3000}
                value={answers[index] ?? ""}
                onChange={(e) => setAnswers({ ...answers, [index]: e.target.value })}
                placeholder="Запиши решение или обдумай его про себя"
              />
            </label>
            <p className={css.private}>
              Записи остаются на этой странице до перезагрузки. Скачай их перед уходом. Они не отправляются на проверку.
            </p>
            <div className={css.actions}>
              <button
                type="button"
                aria-expanded={revealed}
                aria-controls={answerId}
                className={css.primary}
                onClick={() => setRevealed((v) => !v)}
              >
                {revealed ? "Скрыть разбор" : "Сверить решение"}
              </button>
              {hasAnswers && (
                <LessonFile
                  filename={pdf.split("/").pop()!.replace(".pdf", "-notes.md")}
                  label="Скачать записи"
                  value={file()}
                />
              )}
            </div>
            <div className={css.solution} ref={solution} id={answerId} hidden={!revealed}>
              <h3>Как рассуждать</h3>
              <p>{current.answer}</p>
              <h3>Если изменить условия</h3>
              <p>{current.follow}</p>
            </div>
            <div className={css.row + " " + css.bottom}>
              <a className={css.download} href={pdf} download>
                <Download size={17} />
                Тетрадь в PDF
              </a>
              {index < cases.length - 1 ? (
                <button type="button" className={css.secondary} onClick={() => select(index + 1)}>
                  Дальше <ChevronRight size={17} />
                </button>
              ) : (
                <button type="button" className={css.secondary} onClick={() => box.current?.close()}>
                  Закончить
                </button>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
