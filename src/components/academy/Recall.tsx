"use client";

import { useRef, useState } from "react";
import { BookOpenText, Brain, Check, CircleCheck, Layers, RotateCcw, X } from "lucide-react";
import type { RecallDeck } from "@/content/academy/recall/types";
import { LessonFile } from "./LessonFiles";
import css from "./Recall.module.css";

type Props = {
  deck: RecallDeck;
  number: number;
  file: string;
  remembered: readonly number[];
  onRemember: (remembered: number[]) => void;
};

export function Recall({ deck, number, file, remembered, onRemember }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const task = useRef<HTMLDivElement>(null);
  const [glossary, setGlossary] = useState(true);
  const [remaining, setRemaining] = useState<number[]>([]);
  const [revealed, reveal] = useState(false);
  const all = deck.map((_, i) => i);
  const todo = all.filter((i) => !remembered.includes(i));
  const done = all.length - todo.length;
  const current = remaining[0];
  const card = deck[current];
  const handout = [
    "# KiteGrip · Повторение · Модуль 0" + number,
    "Сначала запиши ответы на четыре вопроса. Затем сверь их с разбором внизу.",
    ...deck.map(([, , prompt], i) => "## " + (i + 1) + ". " + prompt),
    "---",
    ...deck.map(
      ([title, definition, , answer], i) => "## " + (i + 1) + ". " + title + "\n\n" + definition + "\n\n" + answer,
    ),
  ].join("\n\n");
  const focusTask = () =>
    window.requestAnimationFrame(() => {
      if (dialog.current?.open) task.current?.focus();
    });
  function begin(again = false) {
    if (again) onRemember([]);
    setRemaining(again ? all : todo);
    setGlossary(false);
    reveal(false);
    focusTask();
  }
  function mark(known: boolean) {
    if (known) onRemember([...remembered, current]);
    setRemaining(remaining.slice(1));
    reveal(false);
    focusTask();
  }
  return (
    <>
      <button
        className={css.trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setGlossary(true);
          dialog.current?.showModal();
          dialog.current?.scrollTo(0, 0);
        }}
      >
        <Layers aria-hidden="true" size={17} />
        Карточки{" "}
        <span>
          {done}/{all.length}
        </span>
      </button>
      <dialog className={css.modal} aria-label="Карточки модуля" ref={dialog}>
        <div className={css.bar}>
          <h2>Модуль 0{number} · Карточки</h2>
          <button
            type="button"
            className={css.close}
            aria-label="Закрыть карточки"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <div className={css.body}>
          <div className={css.tabs} role="group" aria-label="Режим карточек">
            <button type="button" aria-pressed={glossary} onClick={() => setGlossary(true)}>
              <BookOpenText size={17} />
              Словарь
            </button>
            <button
              type="button"
              aria-pressed={!glossary}
              onClick={() => {
                if (glossary) begin();
              }}
            >
              <Brain size={17} />
              Проверить себя
            </button>
          </div>
          {glossary ? (
            <dl className={css.dictionary}>
              {deck.map(([title, definition], i) => (
                <div key={title}>
                  <dt>
                    <span>0{i + 1}</span>
                    {title}
                    {remembered.includes(i) && (
                      <span aria-label="Помню" role="img">
                        <CircleCheck size={18} />
                      </span>
                    )}
                  </dt>
                  <dd>{definition}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div ref={task} className={css.task} tabIndex={-1}>
              <div className={css.steps} aria-label={"Помню " + done + " из " + all.length} role="img">
                {all.map((i) => (
                  <span key={i} data-current={i === current} data-done={remembered.includes(i)} />
                ))}
              </div>
              {card ? (
                <>
                  <div aria-live="polite" aria-atomic="true">
                    <p className={css.label}>
                      Карточка 0{current + 1} · {card[0]}
                    </p>
                    <h3>{card[2]}</h3>
                  </div>
                  {!revealed ? (
                    <>
                      <p>Сформулируй ответ своими словами. Потом сравни его с разбором.</p>
                      <button
                        type="button"
                        className={css.primary}
                        onClick={() => {
                          reveal(true);
                          focusTask();
                        }}
                      >
                        Показать разбор
                      </button>
                    </>
                  ) : (
                    <>
                      <div className={css.reply}>
                        <b>Ход решения</b>
                        <p>{card[3]}</p>
                      </div>
                      <div className={css.actions}>
                        <button type="button" className={css.outline} onClick={() => mark(false)}>
                          <RotateCcw size={16} />
                          Ещё раз
                        </button>
                        <button type="button" className={css.primary} onClick={() => mark(true)}>
                          <Check size={18} />
                          Помню
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className={css.label}>
                    Помню {done} из {all.length}
                  </p>
                  <h3>{todo.length ? "Повторим сложные места?" : "Все карточки разобраны"}</h3>
                  <p>
                    {todo.length
                      ? "В следующем круге останутся только карточки без отметки «Помню»."
                      : "Закрой окно, чтобы продолжить урок. Можно вернуться позже и пройти весь набор ещё раз."}
                  </p>
                  {todo.length ? (
                    <button type="button" className={css.primary} onClick={() => begin()}>
                      Повторить оставшиеся · {todo.length}
                    </button>
                  ) : (
                    <button type="button" className={css.outline} onClick={() => begin(true)}>
                      <RotateCcw size={16} />
                      Начать заново
                    </button>
                  )}
                </>
              )}
            </div>
          )}
          <div className={css.bottom}>
            <small>Для самопроверки. Отметки хранятся в этом браузере и не влияют на оценку.</small>
            <LessonFile label="Скачать карточки" value={handout} filename={"recall-" + file} />
          </div>
        </div>
      </dialog>
    </>
  );
}
