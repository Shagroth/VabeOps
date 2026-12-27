"use client";

import { Recall } from "@/components/academy/Recall";
import type { RecallDeck } from "@/content/academy/recall/types";
import { Workshop } from "@/components/academy/Workshop";
import type { Workshop as Experiment } from "@/content/academy/sim";
import { saveStep } from "@/app/modules/[id]/actions";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PrototypeModule, PrototypeStep } from "@/content/demo-course-program";
import { ENGINEER_ROLE_LABEL } from "@/content/engineer-roles";
import { sendArtifactToSubmission, type WorkspaceFlowLinks } from "@/lib/artifact-bridge";
import { orderLessonChoices } from "@/lib/lesson-choices";
import { resumeLesson } from "@/lib/lesson-progress";
import { useFunnel, type FunnelTarget } from "./useFunnel";
import { LessonDiagramFigure } from "./LessonDiagram";
import {
  BTN,
  CARD,
  Checklist,
  ChoiceButton,
  Feedback,
  FIELD,
  FileCard,
  FlowPlaceholder,
  FlowShell,
  LabField,
  LabProgress,
  Label,
  Lesson,
  Question,
  StarterCase,
} from "./flow-ui";

type FlowState = {
  step: number;
  maxStepReached: number;
  answers: Record<string, string>;
  fields: Record<string, string>;
  reflection: string;
  finished: boolean;
  observation?: string;
  remembered: number[];
};

function storageKeyOf(module: PrototypeModule) {
  return module.storageKey ?? `vabeops-module-${module.number}-v1`;
}

function initialState(module: PrototypeModule): FlowState {
  return {
    step: 0,
    maxStepReached: 0,
    answers: {},
    fields: Object.fromEntries(module.labFields.map((field) => [field.key, ""])),
    reflection: "",
    finished: false,
    remembered: [],
  };
}

function loadState(module: PrototypeModule, key: string, initialStep?: number): FlowState {
  const empty = { ...initialState(module), ...resumeLesson(module.steps.length, initialStep) };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return empty;
    const saved = JSON.parse(raw) as Partial<FlowState> & { pendingStep?: number };
    const records = (value: unknown): Record<string, string> =>
      !value || typeof value !== "object"
        ? {}
        : Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v === "string"));
    return {
      ...empty,
      finished: saved.finished === true,
      reflection: typeof saved.reflection === "string" ? saved.reflection : "",
      observation: typeof saved.observation === "string" ? saved.observation : undefined,
      remembered: Array.isArray(saved.remembered)
        ? saved.remembered.filter((k) => Number.isInteger(k) && k >= 0 && k < 4)
        : [],
      ...resumeLesson(module.steps.length, initialStep, saved),
      answers: { ...empty.answers, ...records(saved.answers) },
      fields: { ...empty.fields, ...records(saved.fields) },
    };
  } catch {
    return empty;
  }
}

function formatArtifact(
  module: PrototypeModule,
  fields: Record<string, string>,
  reflection: string,
  observation?: string,
) {
  const sections = module.labFields
    .map((field, index) => `## ${index + 1}. ${field.label}\n${fields[field.key] || "_Не заполнено_"}`)
    .join("\n\n");
  return `# ${module.artifactName}\n\nМодуль ${String(module.number).padStart(2, "0")}: ${module.title}\n\n${sections}${observation ? `\n\n## Наблюдение из тренажёра\n${observation}` : ""}\n\n## Следующий шаг\n${reflection || "_Не заполнено_"}\n`;
}

export function PrototypeModuleFlow({
  module,
  workspace,
  track,
  progress,
  experiment,
  deck,
}: {
  deck?: RecallDeck;
  experiment?: Experiment;
  progress?: { moduleId: string; enrollmentId: string; step?: number };
  module: PrototypeModule;
  workspace?: WorkspaceFlowLinks;
  track?: FunnelTarget;
}) {
  const mark = useFunnel(track);
  const storageKey = progress ? "kg:" + progress.enrollmentId + ":" + progress.moduleId : storageKeyOf(module);
  const moduleId = progress?.moduleId;
  const initialStep = progress?.step;
  const [state, setState] = useState(() => initialState(module));
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [sync, setSync] = useState<number | "saving" | "retry" | undefined>(initialStep);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const heading = useRef<HTMLHeadingElement>(null);
  const focusReady = useRef(false);
  const restoredKey = useRef<string | null>(null);
  const lastStep = module.steps.length - 1;
  const labIndex = module.steps.findIndex((step) => step.id === "lab");
  const artifactIndex = module.steps.findIndex((step) => step.id === "artifact");

  useEffect(() => {
    // A save can return a new RSC payload with an older cursor. Only restore
    // on entry to this draft. After that the learner controls navigation.
    if (restoredKey.current === storageKey) return;
    restoredKey.current = storageKey;
    setState(() => loadState(module, storageKey, initialStep));
    setHydrated(true);
  }, [module, storageKey, initialStep]);

  const pendingStep = Boolean(moduleId) && sync !== state.step;

  useEffect(() => {
    if (!hydrated || !moduleId || !pendingStep) return;
    const step = state.step;
    let active = true;
    let running = false;
    const persist = async () => {
      if (running || !active) return;
      running = true;
      // Returning to an earlier step must also be saved if a different
      // request has already left the browser.
      setSync("saving");
      const saved = await saveStep(moduleId, step).catch(() => false);
      if (active) setSync(saved ? step : "retry");
      running = false;
    };
    const timer = window.setTimeout(persist, 350);
    window.addEventListener("online", persist);
    window.addEventListener("focus", persist);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("online", persist);
      window.removeEventListener("focus", persist);
    };
  }, [hydrated, moduleId, pendingStep, state.step]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const draft = pendingStep ? { ...state, pendingStep: state.step } : state;
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMemoryOnly(true);
    }
  }, [hydrated, storageKey, state, pendingStep]);

  useEffect(() => {
    if (!hydrated) return;
    // Skip the first run: focusing the heading on page load would scroll
    // the visitor past the module hero. Later step changes do move focus.
    if (!focusReady.current) {
      focusReady.current = true;
      return;
    }
    heading.current?.focus();
  }, [hydrated, state.step]);

  useEffect(() => {
    if (!hydrated) return;
    mark("open");
    if (labIndex >= 0 && state.maxStepReached >= labIndex) mark("lab");
    if (artifactIndex >= 0 && state.maxStepReached >= artifactIndex) mark("artifact");
    if (state.finished) mark("finished");
  }, [hydrated, mark, labIndex, artifactIndex, state.maxStepReached, state.finished]);

  const completedFields = module.labFields.filter(
    (field) => (state.fields[field.key] ?? "").trim().length >= 12,
  ).length;
  const artifact = useMemo(
    () => formatArtifact(module, state.fields, state.reflection, state.observation),
    [module, state.fields, state.reflection, state.observation],
  );
  const current = module.steps[state.step];
  const stepTime = current.includesHomework
    ? `≈ ${current.minutes} мин на условия · ${module.practiceMinutes.join("–")} мин на практику`
    : `≈ ${current.minutes} мин`;
  const saveNote = !progress
    ? "записи в этом браузере"
    : sync === "retry"
      ? "шаг и записи пока в браузере. Повторим сохранение шага при подключении"
      : pendingStep
        ? "сохраняем шаг, записи в браузере"
        : "шаг в кабинете, записи в браузере";
  const answer = state.answers[current.id];
  const canAdvance =
    state.step === labIndex
      ? completedFields === module.labFields.length
      : state.step === artifactIndex
        ? false
        : current.checkpoint
          ? answer === current.checkpoint.correctId || state.maxStepReached > state.step
          : true;

  function goTo(step: number) {
    if (step > state.maxStepReached) return;
    setState((currentState) => ({ ...currentState, step }));
  }

  function next() {
    const target = Math.min(state.step + 1, lastStep);
    setState((currentState) => ({
      ...currentState,
      step: target,
      maxStepReached: Math.max(currentState.maxStepReached, target),
    }));
  }

  function back() {
    setState((currentState) => ({ ...currentState, step: Math.max(0, currentState.step - 1) }));
  }

  function reset() {
    if (!window.confirm("Сбросить шаги, карточки, конспект и черновик этого модуля? Отправленные работы сохранятся."))
      return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      setMemoryOnly(true);
    }
    setState(initialState(module));
    setCopyState("idle");
  }

  async function copyArtifact() {
    try {
      await navigator.clipboard.writeText(artifact);
      setCopyState("copied");
      mark("export");
    } catch {
      setCopyState("failed");
    }
  }

  function downloadArtifact() {
    const blob = new Blob([artifact], { type: "text/markdown;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = module.artifactFile;
    anchor.click();
    mark("export");
    window.setTimeout(() => URL.revokeObjectURL(href), 2000);
  }

  if (!hydrated) return <FlowPlaceholder />;

  const experimentPanel = experiment && (
    <Workshop
      experiment={experiment}
      observation={state.observation}
      onRecord={(observation) => setState((s) => ({ ...s, observation }))}
    />
  );

  return (
    <FlowShell
      eyebrow={`Модуль 0${module.number}`}
      title={module.title}
      note={
        module.flowNote ?? `Результат модуля — ${module.artifactName}. Его можно скачать и проверить на своей задаче.`
      }
      steps={module.steps}
      step={state.step}
      maxStepReached={state.maxStepReached}
      finished={state.finished}
      topNote={
        memoryOnly
          ? "Браузер не сохраняет черновик. Скачай результат перед выходом."
          : `${stepTime} · ${saveNote}`
      }
      cards={
        deck && (
          <Recall
            deck={deck}
            number={module.number}
            file={module.artifactFile}
            remembered={state.remembered}
            onRemember={(remembered) => setState((s) => ({ ...s, remembered }))}
          />
        )
      }
      canAdvance={canAdvance}
      onGoTo={goTo}
      onBack={back}
      onNext={next}
      onReset={reset}
    >
      {state.step === labIndex ? (
        <LabLesson
          module={module}
          headingRef={heading}
          state={state}
          completed={completedFields}
          experimentPanel={experimentPanel}
          onRemove={() => setState((s) => ({ ...s, observation: undefined }))}
          onField={(key, value) =>
            setState((currentState) => ({ ...currentState, fields: { ...currentState.fields, [key]: value } }))
          }
          onExample={() =>
            setState((currentState) => ({
              ...currentState,
              fields: Object.fromEntries(
                module.labFields.map((field) => [
                  field.key,
                  currentState.fields[field.key]?.trim() ? currentState.fields[field.key] : field.example,
                ]),
              ),
            }))
          }
        />
      ) : state.step === artifactIndex ? (
        <ArtifactLesson
          module={module}
          headingRef={heading}
          state={state}
          artifact={artifact}
          copyState={copyState}
          onReflection={(value) => setState((currentState) => ({ ...currentState, reflection: value }))}
          onCopy={copyArtifact}
          onDownload={downloadArtifact}
          onFinish={() => setState((currentState) => ({ ...currentState, finished: true }))}
          workspace={workspace}
          canSubmit={!!progress}
        />
      ) : (
        <ConceptLesson
          step={current}
          choiceKey={storageKey}
          stepIndex={state.step}
          experimentPanel={state.step === 0 ? experimentPanel : undefined}
          headingRef={heading}
          answer={answer}
          onAnswer={(value) =>
            setState((currentState) => ({ ...currentState, answers: { ...currentState.answers, [current.id]: value } }))
          }
        />
      )}
    </FlowShell>
  );
}

type HeadingRef = React.RefObject<HTMLHeadingElement | null>;

function ConceptLesson({
  step,
  choiceKey,
  stepIndex,
  headingRef,
  answer,
  onAnswer,
  experimentPanel,
}: {
  experimentPanel?: React.ReactNode;
  step: PrototypeStep;
  choiceKey: string;
  stepIndex: number;
  headingRef: HeadingRef;
  answer?: string;
  onAnswer: (value: string) => void;
}) {
  return (
    <Lesson headingRef={headingRef} kicker={step.kicker} title={step.title} lead={step.lead}>
      {step.theory && (
        <div className="mb-8 max-w-[62ch] space-y-4 text-[17px] leading-[1.65]">
          {step.theory.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )}
      {experimentPanel}
      {step.diagram && <LessonDiagramFigure diagram={step.diagram} />}
      <div
        className={`grid gap-4 ${step.notes.length === 3 ? "@min-[620px]/content:grid-cols-3" : "@min-[428px]/content:grid-cols-2"}`}
      >
        {step.notes.map((note) => (
          <article key={`${step.id}-${note.number}`} className={CARD}>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[15px] text-string">{note.number}</span>
              {note.signal && (
                <span className="rounded-full bg-paper-deep px-3 py-1 font-mono text-xs text-graphite-muted">
                  {note.signal}
                </span>
              )}
            </div>
            <h3 className="mt-6 text-[22px] font-bold leading-tight tracking-[-0.015em]">{note.title}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-graphite-soft">{note.body}</p>
          </article>
        ))}
      </div>

      {step.caseStudy && (
        <FileCard name={step.caseStudy.label} className="mt-5">
          <div className="pb-8 pr-6 sm:pr-8">
            <h3 className="text-[28px] font-extrabold leading-[1.05] tracking-[-0.03em]">{step.caseStudy.title}</h3>
            <p className="mt-4 max-w-[65ch] leading-relaxed text-ink-muted">{step.caseStudy.body}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {step.caseStudy.signals.map((signal) => (
                <li
                  key={signal}
                  className="rounded-full border border-ink-line px-3.5 py-1.5 font-mono text-[13px] text-ink-muted"
                >
                  {signal}
                </li>
              ))}
            </ul>
          </div>
        </FileCard>
      )}

      {step.examples && (
        <div className="mt-5 grid min-w-0 gap-4">
          {step.examples.map((example) => (
            <FileCard key={example.label} name={example.label}>
              <pre
                tabIndex={0}
                role="region"
                aria-label={"Пример · " + example.label}
                className="overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-on-ink pb-7 pr-6 font-mono text-sm leading-relaxed text-ink-muted"
              >
                <code>{example.code}</code>
              </pre>
            </FileCard>
          ))}
        </div>
      )}

      {step.roleTasks && (
        <section className="mt-8" aria-label="Задачи по ролям">
          <Label>Задачи по ролям</Label>
          <p className="mt-2 max-w-[60ch] text-[15px] text-graphite-soft">
            Выбери свою роль и реши задачу на своём стеке. Ответ пригодится в лаборатории и домашней работе.
          </p>
          <ul className="mt-4 grid gap-3 @min-[460px]/content:grid-cols-2">
            {step.roleTasks.map((item) => (
              <li key={item.role} className="rounded-[18px] border border-hairline-strong bg-white p-5">
                <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-system">
                  {ENGINEER_ROLE_LABEL[item.role]}
                </span>
                <p className="mt-2 text-[15px] leading-relaxed">{item.task}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {step.checkpoint && (
        <Question label="Точка решения" title={step.checkpoint.prompt} description={step.checkpoint.context}>
          {orderLessonChoices(step.checkpoint, choiceKey, stepIndex).map((option) => (
            <ChoiceButton key={option.id} selected={answer === option.id} onClick={() => onAnswer(option.id)}>
              {option.label}
            </ChoiceButton>
          ))}
          {answer && (
            <Feedback good={answer === step.checkpoint.correctId} goodLabel="Точно" retryLabel="Попробуй ещё раз">
              {answer === step.checkpoint.correctId ? step.checkpoint.success : step.checkpoint.retry}
            </Feedback>
          )}
        </Question>
      )}
      {step.references && (
        <section aria-label="Дополнительное чтение" className="mt-8">
          <Label>Дополнительное чтение</Label>
          <ul className="mt-2 space-y-2">
            {step.references.map((reference) => (
              <li key={reference.href}>
                <a className="kg-link" href={reference.href}>
                  {reference.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Lesson>
  );
}

function LabLesson({
  module,
  headingRef,
  state,
  completed,
  onField,
  onExample,
  onRemove,
  experimentPanel,
}: {
  onRemove: () => void;
  experimentPanel?: React.ReactNode;
  module: PrototypeModule;
  headingRef: HeadingRef;
  state: FlowState;
  completed: number;
  onField: (key: string, value: string) => void;
  onExample: () => void;
}) {
  return (
    <Lesson
      headingRef={headingRef}
      kicker={module.labKicker ?? "05 / Field lab"}
      title={module.labTitle}
      lead={module.labLead}
    >
      {state.observation && (
        <aside aria-label="Наблюдение из тренажёра" className="mb-5 rounded-[18px] border border-hairline p-5">
          <Label>Наблюдение из тренажёра</Label>
          <p className="mt-2 whitespace-pre-wrap text-[15px]">{state.observation}</p>
          <button type="button" onClick={onRemove} className="kg-link mt-3 min-h-10 text-sm">
            Убрать из конспекта
          </button>
        </aside>
      )}
      {experimentPanel && (
        <details className="mb-5">
          <summary className="cursor-pointer font-semibold text-signal">Повторить опыт в тренажёре</summary>
          {experimentPanel}
        </details>
      )}
      <StarterCase
        title="Нужен пример для старта?"
        text="В пустых полях появится учебный пример. Твои записи сохранятся. Перепиши пример под свою задачу и добавь собственные наблюдения."
        action="Заполнить пустые поля"
        onClick={onExample}
      />
      <div className="mt-5 space-y-4">
        {module.labFields.map((field, index) => {
          const value = state.fields[field.key] ?? "";
          return (
            <LabField
              key={field.key}
              title={`0${index + 1}. ${field.label}`}
              prompt={field.prompt}
              value={value}
              ready={value.trim().length >= 12}
              placeholder={field.placeholder}
              onChange={(next) => onField(field.key, next)}
            />
          );
        })}
      </div>
      <LabProgress label="Готово полей" done={completed} total={module.labFields.length} />
    </Lesson>
  );
}

function ArtifactLesson({
  module,
  headingRef,
  state,
  artifact,
  copyState,
  onReflection,
  onCopy,
  onDownload,
  onFinish,
  workspace,
  canSubmit,
}: {
  module: PrototypeModule;
  canSubmit: boolean;
  headingRef: HeadingRef;
  state: FlowState;
  artifact: string;
  copyState: "idle" | "copied" | "failed";
  onReflection: (value: string) => void;
  onCopy: () => void;
  onDownload: () => void;
  onFinish: () => void;
  workspace?: WorkspaceFlowLinks;
}) {
  const next = module.number < 5 ? module.number + 1 : null;
  const coursePath = module.coursePath ?? "/demo-course";
  const nextHref = workspace ? workspace.nextHref : next ? `${coursePath}/${next}` : null;
  const nextLabel = workspace ? (workspace.nextLabel ?? "К следующей неделе →") : `К модулю ${next} →`;
  const overviewHref = workspace ? workspace.overviewHref : coursePath;
  return (
    <Lesson
      headingRef={headingRef}
      kicker={module.artifactKicker ?? "06 / Takeaway"}
      title={module.artifactName}
      lead={
        module.artifactLead ??
        "Проверь результат по критериям, скачай черновик и попробуй его на реальной задаче. Запиши, что пришлось уточнить."
      }
    >
      <div className="grid min-w-0 gap-5 @min-[760px]/content:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <FileCard name={module.artifactFile} status="ready" className="self-start">
          <pre
            tabIndex={0}
            role="region"
            aria-label={"Содержимое файла · " + module.artifactFile}
            className="rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-on-ink max-h-[560px] min-w-0 overflow-auto whitespace-pre-wrap break-words pb-7 pr-6 font-mono text-sm leading-relaxed text-ink-muted"
          >
            {artifact}
          </pre>
        </FileCard>
        <div className="space-y-4">
          <div className={CARD}>
            <Label>Самопроверка · {module.rubric.length}</Label>
            <Checklist items={module.rubric} />
          </div>
          <label className={`block ${CARD}`}>
            <span className="text-lg font-bold tracking-[-0.01em]">
              {module.reflectionPrompt ? "Следующий шаг" : "Договор с собой"}
            </span>
            <span className="mt-1.5 block text-[15px] text-graphite-soft">
              {module.reflectionPrompt ?? "На какой задаче проверишь результат в течение недели?"}
            </span>
            <textarea
              value={state.reflection}
              onChange={(event) => onReflection(event.target.value)}
              rows={3}
              className={`mt-4 ${FIELD}`}
              placeholder="На следующей задаче я…"
            />
          </label>
          <div className="grid gap-2.5 @min-[545px]/content:grid-cols-2 @min-[760px]/content:grid-cols-1">
            <button type="button" onClick={onCopy} className={BTN.dark}>
              {copyState === "copied"
                ? "Скопировано ✓"
                : copyState === "failed"
                  ? "Не удалось скопировать"
                  : "Скопировать артефакт"}
            </button>
            <button type="button" onClick={onDownload} className={BTN.outline}>
              Скачать .md
            </button>
            {canSubmit && (
              <button
                type="button"
                onClick={() => sendArtifactToSubmission(artifact)}
                className={`${BTN.outline} @min-[545px]/content:col-span-2 @min-[760px]/content:col-span-1`}
              >
                Перенести в сдачу ↓
              </button>
            )}
          </div>
          {state.finished ? (
            <div className="kg-rise rounded-[24px] bg-sky-tint p-6" role="status">
              <Label tone="system">Уроки пройдены</Label>
              <p className="mt-2 leading-relaxed">
                Скачай свою работу и переходи к самостоятельному заданию. Для зачёта нужна принятая работа в кабинете.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href="#homework" className={BTN.small}>
                  К заданию ↓
                </a>
                <Link href={nextHref ?? overviewHref} className="kg-link font-semibold">
                  {nextHref ? nextLabel : "К обзору курса →"}
                </Link>
                {nextHref && (
                  <Link href={overviewHref} className="kg-link inline-flex min-h-11 items-center font-semibold">
                    Вся программа
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <button type="button" onClick={onFinish} className={`w-full ${BTN.primary}`}>
              Завершить уроки
            </button>
          )}
        </div>
      </div>
    </Lesson>
  );
}
