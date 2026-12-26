"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Check, FilePenLine, Send, ShieldCheck } from "lucide-react";
import { submitAssignment } from "@/app/modules/[id]/actions";
import type { CourseKey } from "@/content/course-list";
import { ARTIFACT_EVENT, SUBMISSION_ANCHOR, mergeArtifactIntoContent } from "@/lib/artifact-bridge";
import { MAX_SUBMISSION_CONTENT_LEN, SUBMISSION_FIELD_LIMIT } from "@/lib/submission-limits";
import { readDraft, textFields, withinLimits, sameAssignment, type DecisionBreakdown } from "@/lib/assignment-draft";

const example: Record<CourseKey, string> = {
  ENGINEERS: "Ссылка на изменения, результаты тестов и короткий разбор решения",
  FIRST_FLIGHT: "Вставь текст работы. Покажи исходную задачу, ответ ИИ и свои исправления",
  AI_ENGINEERING: "Приведи исходные числа, формулы, результат сравнения и решение",
  RAG_ENGINEERING: "Покажи запрос, найденные документы и результаты проверок",
  PRODUCTION_AGENTS: "Приведи последовательность событий, действия помощника и итог проверки",
  DESIGNERS: "Ссылка на макет или описание экранов, переходов и проверки с гостем",
};
const fields = [
  ["task", "Задача", "Какой результат нужен и кому?"],
  ["approach", "Подход", "На чём основано решение?"],
  ["rejectedAlternative", "Альтернатива", "Какой ещё вариант был и почему не подошёл?"],
  ["verification", "Проверка", "Что проверялось и что получилось?"],
  ["riskOrLimit", "Риск или ограничение", "Где этот подход может подвести?"],
  ["revisitCondition", "Условие пересмотра", "При каком изменении стоит выбрать другой путь?"],
] as const;

const area =
  "w-full min-w-0 resize-y rounded-xl border border-hairline-strong bg-white px-3.5 py-3 text-base leading-relaxed text-graphite outline-none focus:border-signal focus:ring-2 focus:ring-signal/15 disabled:opacity-60 sm:text-[15px]";
function Counter({ n, max }: { n: number; max: number }) {
  return (
    <span
      aria-live={n > max ? "polite" : undefined}
      className={"text-xs font-normal tabular-nums " + (n > max ? "font-semibold text-red-700" : "text-graphite-muted")}
    >
      {n > max ? "Убери " + (n - max) + " зн." : n + " / " + max}
    </span>
  );
}

export function SubmissionForm({
  moduleId,
  enrollmentId,
  version,
  courseKey,
  accepted,
  initial,
  conditionsChangedMd,
  initialPublished = false,
  decisionRecord = false,
}: {
  moduleId: string;
  enrollmentId: string;
  version: string;
  courseKey: CourseKey;
  accepted: boolean;
  initial: Partial<DecisionBreakdown>;
  conditionsChangedMd?: string | null;
  initialPublished?: boolean;
  decisionRecord?: boolean;
}) {
  const storage = "kg:submission:" + enrollmentId + ":" + moduleId;
  const [values, setValues] = useState(() => textFields(initial, decisionRecord));
  const [allowAgent, setAllowAgent] = useState(false);
  const [publish, setPublish] = useState(initialPublished);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<"saved" | "restored" | "memory" | "none">("none");
  const [prior, setPrior] = useState<DecisionBreakdown | null>(null);
  const ready = useRef(false);
  const valid = withinLimits(values);
  const filled = fields.filter(([k]) => values[k].trim()).length;

  // Only restore in this tab and for the exact enrollment, module and server
  // version. A more recent submission on another device wins by default.
  useEffect(() => {
    if (ready.current) return;
    ready.current = true;
    try {
      const stored = readDraft(window.sessionStorage.getItem(storage), decisionRecord);
      if (!stored || sameAssignment(stored.values, textFields(initial, decisionRecord))) return;
      if (stored.version !== version) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrior(stored.values);
      } else {
        setValues(stored.values);
        setDraft("restored");
      }
    } catch {
      setDraft("memory");
    }
  }, [storage, version, decisionRecord, initial]);

  const update = useCallback(
    (next: DecisionBreakdown) => {
      setValues(next);
      setError("");
      setSaved(false);
      setPrior(null);
      try {
        window.sessionStorage.setItem(storage, JSON.stringify({ values: next, version }));
        setDraft("saved");
      } catch {
        setDraft("memory");
      }
    },
    [storage, version],
  );

  function forget() {
    try {
      window.sessionStorage.removeItem(storage);
    } catch {
      /* Storage can be disabled. */
    }
    setDraft("none");
    setPrior(null);
  }
  function reset() {
    if (!window.confirm("Удалить черновик из этой вкладки? Отправленные работы сохранятся.")) return;
    forget();
    setValues(textFields(initial, decisionRecord));
    setError("");
    setSaved(false);
    setAllowAgent(false);
    setPublish(initialPublished);
  }
  useEffect(() => {
    function onArtifact(event: Event) {
      const artifact = (event as CustomEvent<string>).detail;
      if (typeof artifact !== "string" || !artifact.trim() || isPending) return;
      const content = mergeArtifactIntoContent(values.content, artifact);
      if (content !== values.content) update({ ...values, content });
    }
    window.addEventListener(ARTIFACT_EVENT, onArtifact);
    return () => window.removeEventListener(ARTIFACT_EVENT, onArtifact);
  }, [values, isPending, update]);

  return (
    <form
      id={SUBMISSION_ANCHOR}
      className="@container flex min-w-0 scroll-mt-24 flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (isPending || saved || !valid || !values.content.trim()) return;
        if (
          accepted &&
          !window.confirm(
            "Работа уже принята. Отправить новую версию на проверку? До нового решения она будет в очереди.",
          )
        )
          return;
        setError("");
        startTransition(async () => {
          try {
            await submitAssignment(moduleId, values, publish, allowAgent);
            forget();
            setAllowAgent(false);
            setSaved(true);
          } catch {
            setError("Не удалось отправить. Проверь соединение и попробуй ещё раз. Текст остался в форме.");
          }
        });
      }}
    >
      {prior && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
          <b>Нашёлся черновик предыдущей версии.</b> Ниже показана последняя отправленная работа. При правке старый
          черновик заменится.
          <div className="mt-2 flex flex-wrap gap-x-4">
            <button className="min-h-11 font-semibold underline" type="button" onClick={() => update(prior)}>
              Восстановить черновик
            </button>
            <button className="min-h-11 underline" type="button" onClick={forget}>
              Оставить отправленную
            </button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <label
          className="mb-2 flex flex-wrap items-center justify-between gap-3 text-base font-semibold"
          htmlFor="result-text"
        >
          Результат <Counter n={values.content.length} max={MAX_SUBMISSION_CONTENT_LEN} />
        </label>
        <textarea
          aria-label="Результат"
          id="result-text"
          className={area}
          rows={6}
          required
          disabled={isPending}
          value={values.content}
          aria-invalid={values.content.length > MAX_SUBMISSION_CONTENT_LEN}
          onChange={(e) => update({ ...values, content: e.target.value })}
          placeholder={decisionRecord ? "Вставь текст agent-decision-record.md" : example[courseKey]}
        />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 text-[13px] text-graphite-muted">
          <span role="status" className="inline-flex gap-1.5">
            {draft === "memory"
              ? "Браузер не сохраняет черновик. Скопируй текст перед выходом."
              : saved
                ? "Работа в очереди на проверку."
                : draft === "restored"
                  ? "Черновик восстановлен в этой вкладке."
                  : draft === "saved"
                    ? "Черновик сохранён до закрытия вкладки."
                    : "Текст черновика сохраняется до закрытия вкладки."}
          </span>
          {(draft === "saved" || draft === "restored") && (
            <button
              type="button"
              disabled={isPending}
              onClick={reset}
              className="min-h-11 text-signal underline underline-offset-4"
            >
              Удалить черновик
            </button>
          )}
        </div>
      </div>

      {!decisionRecord && (
        <fieldset
          disabled={isPending}
          className="min-w-0 rounded-2xl border border-hairline bg-[var(--surface)] p-3 sm:p-5"
        >
          <legend className="flex max-w-full flex-wrap items-center gap-2 px-2 text-base font-semibold">
            <FilePenLine size={17} className="text-signal" />
            Разбор решения{" "}
            <span className="text-sm text-signal">
              {filled} / {fields.length}
            </span>
          </legend>
          <div className="grid min-w-0 gap-5 @min-[720px]:grid-cols-2">
            {fields.map(([name, label, placeholder]) => (
              <div className="min-w-0" key={name}>
                <label
                  className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm font-semibold"
                  htmlFor={"result-" + name}
                >
                  {label}
                  {values[name].length > SUBMISSION_FIELD_LIMIT - 200 && (
                    <Counter n={values[name].length} max={SUBMISSION_FIELD_LIMIT} />
                  )}
                </label>
                <textarea
                  id={"result-" + name}
                  className={area}
                  placeholder={placeholder}
                  rows={3}
                  value={values[name]}
                  aria-invalid={values[name].length > SUBMISSION_FIELD_LIMIT}
                  onChange={(e) => update({ ...values, [name]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}
      {conditionsChangedMd && (
        <label className="grid min-w-0 gap-1 rounded-xl border border-amber-200 p-4 text-sm">
          <span className="font-semibold">Изменились условия</span>
          <span className="mb-1 text-graphite-muted">{conditionsChangedMd}</span>
          <textarea
            disabled={isPending}
            rows={3}
            className={area}
            value={values.conditionsResponse}
            onChange={(e) => update({ ...values, conditionsResponse: e.target.value })}
          />
          <Counter n={values.conditionsResponse.length} max={SUBMISSION_FIELD_LIMIT} />
        </label>
      )}

      <fieldset disabled={isPending} className="min-w-0">
        <legend className="mb-3 flex items-center gap-2 font-semibold">
          <ShieldCheck size={18} className="text-signal" />
          Кто увидит эту версию
        </legend>
        <div className="grid gap-3 text-sm text-graphite-soft">
          <label className="flex items-start gap-3">
            <input
              className="mt-1 h-4 w-4 shrink-0 accent-signal"
              type="checkbox"
              checked={publish}
              onChange={(e) => {
                setPublish(e.target.checked);
                setSaved(false);
              }}
            />
            <span>
              Поделиться решением с участниками моего потока. Без этой отметки работу видят только ученик и проверяющие.
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input
              className="mt-1 h-4 w-4 shrink-0 accent-signal"
              type="checkbox"
              checked={allowAgent}
              onChange={(e) => {
                setAllowAgent(e.target.checked);
                setSaved(false);
              }}
            />
            <span>
              Разрешаю ИИ-агенту школы проверить эту версию{decisionRecord ? "" : " и выставить баллы"}. Текст может
              попасть во внешний ИИ-сервис. Без согласия работу проверит наставник.
            </span>
          </label>
        </div>
      </fieldset>

      <p className="text-sm text-graphite-muted">
        Перед отправкой убери персональные данные, секреты и закрытый код компании.
      </p>
      {(!valid || error) && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {!valid ? "Текст сохранён в форме целиком. Сократи отмеченные поля перед отправкой." : error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || saved || !values.content.trim() || !valid}
        className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 self-start rounded-xl bg-signal px-6 py-3 text-[15px] font-semibold text-white hover:bg-sky-deep disabled:bg-slate-500"
      >
        {saved ? <Check size={17} /> : <Send size={17} />}
        {isPending ? "Отправляю…" : saved ? "Отправлено" : "Отправить"}
      </button>
    </form>
  );
}
