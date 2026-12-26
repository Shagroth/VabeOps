"use client";

import { useEffect, useState, useTransition } from "react";
import { submitAssignment, type DecisionBreakdown } from "@/app/modules/[id]/actions";
import { ARTIFACT_EVENT, SUBMISSION_ANCHOR, mergeArtifactIntoContent } from "@/lib/artifact-bridge";
import { MAX_SUBMISSION_CONTENT_LEN } from "@/lib/submission-limits";

const STEPS: {
  key: keyof Omit<DecisionBreakdown, "content" | "conditionsResponse">;
  label: string;
  placeholder: string;
}[] = [
  { key: "task", label: "Задача", placeholder: "Какую задачу решал(а), своими словами" },
  { key: "approach", label: "Подход", placeholder: "Какой подход выбрал(а) и почему" },
  {
    key: "rejectedAlternative",
    label: "Отвергнутая альтернатива",
    placeholder: "Что рассматривал(а), но отклонил(а), и почему",
  },
  {
    key: "verification",
    label: "Проверка",
    placeholder: "Как убедился(ась), что решение работает",
  },
  { key: "riskOrLimit", label: "Риск / ограничение", placeholder: "Что может пойти не так" },
  {
    key: "revisitCondition",
    label: "Условие пересмотра",
    placeholder: "При каком изменении вернулся(ась) бы к этому решению",
  },
];

export function SubmissionForm({
  moduleId,
  initial,
  conditionsChangedMd,
  initialPublished = false,
  decisionRecord = false,
}: {
  moduleId: string;
  initial: Partial<DecisionBreakdown>;
  conditionsChangedMd?: string | null;
  initialPublished?: boolean;
  decisionRecord?: boolean;
}) {
  const breakdown: Partial<DecisionBreakdown> = decisionRecord ? {} : initial;
  const [values, setValues] = useState<DecisionBreakdown>({
    content: initial.content ?? "",
    task: breakdown.task ?? "",
    approach: breakdown.approach ?? "",
    rejectedAlternative: breakdown.rejectedAlternative ?? "",
    verification: breakdown.verification ?? "",
    riskOrLimit: breakdown.riskOrLimit ?? "",
    revisitCondition: breakdown.revisitCondition ?? "",
    conditionsResponse: initial.conditionsResponse ?? "",
  });
  const [allowAgent,setAllowAgent]=useState(false);
  const [publish, setPublish] = useState(initialPublished);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Lab artifact hand-off from the course flow on the same page.
  useEffect(() => {
    function onArtifact(event: Event) {
      const artifact = (event as CustomEvent<string>).detail;
      if (typeof artifact !== "string" || !artifact.trim()) return;
      setValues((prev) => ({
        ...prev,
        content: (decisionRecord ? artifact.trim() : mergeArtifactIntoContent(prev.content, artifact)).slice(0, MAX_SUBMISSION_CONTENT_LEN),
      }));
      setSaved(false);
    }
    window.addEventListener(ARTIFACT_EVENT, onArtifact);
    return () => window.removeEventListener(ARTIFACT_EVENT, onArtifact);
  }, [decisionRecord]);

  function set<K extends keyof DecisionBreakdown>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
          try {
            await submitAssignment(moduleId, values, publish, allowAgent);
            setAllowAgent(false);
            setSaved(true);
          } catch {
            setError("Не удалось отправить. Проверь соединение и попробуй ещё раз — введённый текст не потерян.");
          }
        });
      }}
      id={SUBMISSION_ANCHOR}
      className="flex scroll-mt-24 flex-col gap-5"
    >
      <label className="flex flex-col gap-1 text-sm">
        Результат
        <textarea
          value={values.content}
          onChange={(e) => set("content", e.target.value)}
          placeholder={decisionRecord ? "Вставь текст agent-decision-record.md" : "Ссылка на репозиторий или PR, артефакт из лаборатории, короткое описание решения..."}
          rows={6}
          maxLength={MAX_SUBMISSION_CONTENT_LEN}
          className="w-full rounded-lg border border-hairline p-3"
        />
      </label>

      {!decisionRecord && <fieldset className="rounded-xl border border-hairline p-5">
        <legend className="px-1 text-sm font-medium">Разбор решения</legend>
        <div className="flex flex-col">
          {STEPS.map((step, i) => {
            const filled = values[step.key].trim().length > 0;
            return (
              <div key={step.key} className="relative flex gap-4">
                <div className="relative flex w-[15px] flex-shrink-0 flex-col items-center">
                  <span
                    className={`z-10 mt-1.5 h-[13px] w-[13px] rounded-full border-2 transition-colors duration-200 ${
                      filled ? "border-ink bg-ink" : "border-hairline bg-paper"
                    }`}
                  />
                  {i < STEPS.length - 1 && (
                    <span className="w-px flex-1 bg-hairline" aria-hidden="true" />
                  )}
                </div>
                <label className="flex flex-1 flex-col gap-1 pb-5 text-sm">
                  <span className="font-medium">{step.label}</span>
                  <textarea
                    value={values[step.key]}
                    onChange={(e) => set(step.key, e.target.value)}
                    placeholder={step.placeholder}
                    rows={2}
                    className="rounded-lg border border-hairline p-2 text-sm"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>}

      {conditionsChangedMd && (
        <label className="flex flex-col gap-1 rounded-lg border border-accent-change/40 p-4 text-sm">
          <span className="font-medium">Изменились условия</span>
          <span className="mb-1 text-graphite-muted">{conditionsChangedMd}</span>
          <textarea
            value={values.conditionsResponse}
            onChange={(e) => set("conditionsResponse", e.target.value)}
            rows={3}
            className="rounded-lg border border-hairline p-2"
          />
        </label>
      )}

      <label className="flex items-start gap-2 text-sm text-graphite-muted">
        <input
          type="checkbox"
          checked={publish}
          onChange={(e) => {
            setPublish(e.target.checked);
            setSaved(false);
          }}
          className="mt-0.5"
        />
        <span>
          Поделиться этим решением в «Потоке» когорты. По умолчанию сдача видна только тебе и
          автору — не публикуй здесь секреты или закрытый рабочий код.
        </span>
      </label>

      <label className="flex items-start gap-2 text-sm text-graphite-muted">
        <input className="mt-1 shrink-0" type="checkbox" checked={allowAgent} onChange={e=>{setAllowAgent(e.target.checked);setSaved(false)}}/>
        <span>Разрешаю ИИ-агенту школы проверить эту версию и выставить баллы. Текст работы может попасть во внешний ИИ-сервис. Убери персональные данные, секреты и код компании. Без согласия работу проверит наставник.</span>
      </label>

      {error && (
        <p role="alert" className="text-sm text-accent-change">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || !values.content.trim()}
        className="self-start rounded-lg bg-ink px-4 py-2 text-sm font-medium text-ink-foreground transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100"
      >
        {isPending ? "Сохраняю..." : saved ? "Сохранено ✓" : "Отправить"}
      </button>
    </form>
  );
}
