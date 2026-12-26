import type { Prisma, SubmissionVersion } from "@prisma/client";
import { Bot, ChevronDown, UserRound } from "lucide-react";
import { DECISION_FIELD_LABELS } from "@/lib/decision-field-labels";
import { getCourse } from "@/content/course-catalog";
import { stamp } from "@/lib/school";
import { CourseBadge } from "./CourseBadge";
import { ReviewForm } from "./ReviewForm";
import css from "./School.module.css";

export const reviewIncludes = {
  user: { select: { name: true, email: true } },
  module: {
    select: {
      assignmentMd: true,
      conditionsChangedMd: true,
      weekNumber: true,
      title: true,
      courseModuleNumber: true,
      isOpen: true,
      cohort: { select: { id: true, name: true, course: true } },
    },
  },
  versions: { orderBy: [{ createdAt: "desc" }, { id: "desc" }] },
  feedback: { include: { author: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } },
} satisfies Prisma.SubmissionInclude;
type Work = Prisma.SubmissionGetPayload<{ include: typeof reviewIncludes }>;

function Version({ data }: { data: SubmissionVersion }) {
  const fields = Object.entries(DECISION_FIELD_LABELS)
    .map(([key, label]) => ({
      label,
      value: data[key as keyof SubmissionVersion],
    }))
    .filter((f) => typeof f.value === "string" && f.value);
  return (
    <div className={css.stack}>
      <div className={css.flat}>
        <p className={css.muted}>Результат работы</p>
        <p className="mt-1 whitespace-pre-wrap">{data.content}</p>
      </div>
      {fields.length > 0 && (
        <dl className={css.grid}>
          {fields.map((f) => (
            <div key={f.label}>
              <dt className="mb-1 text-sm font-semibold">{f.label}</dt>
              <dd className="text-sm leading-relaxed whitespace-pre-wrap text-graphite-soft">{String(f.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function agentAllowed(work: Work) {
  return work.agentReviewAllowed && work.module.isOpen && work.versions.length > 0 && work.status === "SUBMITTED";
}

export function WorkCard({ work }: { work: Work }) {
  const { module: m, user, versions, feedback } = work;
  const [latest, ...prior] = versions;
  const track = getCourse(m.cohort.course);
  const task = track.getContent(m.courseModuleNumber)?.homework;
  const pending = work.status === "SUBMITTED";
  const allowed = agentAllowed(work);
  const form = latest && (
    <ReviewForm
      key={latest.id + work.status}
      id={work.id}
      version={latest.id}
      expected={work.status}
      rubric={task?.reviewMode === "decision" ? [] : track.scoring}
      pass={track.passScore}
    />
  );
  return (
    <article className={css.panel + " " + css.stack} id={"work-" + work.id}>
      <div className={css.line}>
        <div className={css.tight}>
          <CourseBadge course={m.cohort.course} />
          <span className={css.muted}>
            {m.cohort.name} · Модуль {m.weekNumber}
          </span>
        </div>
        {pending ? (
          allowed ? (
            <span className={css.positive}>
              <Bot size={16} />
              Доступно агенту
            </span>
          ) : (
            <span className={css.badge}>
              <UserRound size={15} />
              Проверка наставником
            </span>
          )
        ) : (
          <span className={work.status === "ACCEPTED" ? css.positive : css.attention}>
            {work.status === "ACCEPTED" ? "Принято" : "На доработке"}
          </span>
        )}
      </div>
      <div>
        <h2 className="text-[22px]">{m.title}</h2>
        <div className={css.tight + " mt-2"}>
          <span className="text-sm font-semibold">{user.name || user.email}</span>
          {user.name && <span className={css.muted}>{user.email}</span>}
          <span className={css.muted}>
            · Версия {versions.length} · {stamp(latest?.createdAt ?? work.createdAt)} (Тбилиси)
          </span>
        </div>
      </div>
      {(task || m.assignmentMd || m.conditionsChangedMd) && (
        <details className={css.details}>
          <summary>
            <ChevronDown size={15} />
            Задание и критерии приёмки
          </summary>
          <div className={css.flat}>
            {task && (
              <>
                <h3>{task.title}</h3>
                <p className={css.help + " my-2"}>{task.outcome}</p>
                {task.situation.map((p, i) => (
                  <p key={i} className="my-2 text-sm leading-relaxed">
                    {p}
                  </p>
                ))}
                {task.code && (
                  <pre className="my-4 overflow-x-auto whitespace-pre-wrap rounded-xl bg-ink p-4 font-mono text-[13px] text-white">
                    {task.code.value}
                  </pre>
                )}
                <h4 className="my-2 font-semibold">Что требовалось сделать</h4>
                <ol className="list-decimal space-y-1 pl-5 text-sm">
                  {task.tasks.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ol>
                <h4 className="my-2 font-semibold">Критерии приёмки</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {task.acceptance.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </>
            )}
            {m.assignmentMd && (
              <p className="mt-4 whitespace-pre-wrap text-sm">
                <b>Задание потока</b>
                {"\n"}
                {m.assignmentMd}
              </p>
            )}
            {m.conditionsChangedMd && (
              <p className="mt-4 whitespace-pre-wrap text-sm">
                <b>Изменились условия</b>
                {"\n"}
                {m.conditionsChangedMd}
              </p>
            )}
          </div>
        </details>
      )}
      {latest ? <Version data={latest} /> : <p className={css.help}>Содержимое работы не найдено.</p>}
      {prior.length > 0 && (
        <details className={css.details}>
          <summary>
            <ChevronDown size={15} />
            Предыдущие версии · {prior.length}
          </summary>
          {prior.map((v, i) => (
            <div key={v.id} className="mb-4">
              <p className={css.muted + " mb-2"}>
                Версия {prior.length - i} · {stamp(v.createdAt)}
              </p>
              <Version data={v} />
            </div>
          ))}
        </details>
      )}
      {feedback.length > 0 && (
        <div className={css.stack}>
          <h3>История разборов</h3>
          {feedback.map((f) => (
            <div className="border-l-[3px] border-sky-soft pl-4" key={f.id}>
              <div className={css.tight}>
                <b className="text-sm">{f.agentVersionId ? "ИИ-разбор" : f.author.name || f.author.email}</b>
                <span className={css.muted}>{stamp(f.createdAt)}</span>
                {Array.isArray(f.scores) && (
                  <span className={css.badge}>Баллы · {f.scores.map(Number).reduce((a, b) => a + b, 0)}</span>
                )}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm">{f.content || "Без комментария"}</p>
            </div>
          ))}
        </div>
      )}
      {pending
        ? form
        : form && (
            <details className={css.details}>
              <summary>
                <ChevronDown size={16} />
                Пересмотреть решение
              </summary>
              {form}
            </details>
          )}
    </article>
  );
}
