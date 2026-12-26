"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Award, CheckCircle2, ChevronDown, Clock3, Link2 } from "lucide-react";
import { COURSE_LIST, courseImage } from "@/content/course-list";
import { sampleCertificate, studyWeeks, teamPath, WEEKLY_HOURS, type Plan, type Selection } from "@/content/academy/team";
import { LessonFile } from "./LessonFiles";
import css from "@/app/teams/Teams.module.css";

const school = "https://kitegrip.com";

function PlanLink({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <>
      <button type="button" className={css.copyPlan} onClick={copy}>
        <Link2 size={17} aria-hidden />
        Скопировать ссылку
      </button>
      <span role="status" className={status === "idle" ? "sr-only" : css.copyNote}>
        {status === "copied" && "Ссылка на этот план скопирована."}
        {status === "manual" && "Скопируйте адрес из поля ниже."}
      </span>
      {status === "manual" && (
        <input
          className={css.manual}
          aria-label="Ссылка на выбранный план"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      )}
    </>
  );
}

function exportPlan(plan: Plan, budget: number, url: string) {
  const card = COURSE_LIST[plan.key];
  return [
    "KiteGrip · План обучения команды",
    card.title + "\n" + plan.role,
    "Открыть этот план\n" + url,
    "Курс на сайте\n" + school + card.path,
    "Учебная ситуация\n" + plan.problem,
    "Нагрузка на участника\nПримерно " +
      plan.hours.join("–") +
      " ч на занятия и практику. Если выделять " +
      budget +
      " ч в неделю, ориентир по сроку составит " +
      studyWeeks(plan.minutes, budget) +
      " нед. Подготовку среды, ожидание обратной связи и доработку планируем отдельно.",
    "Что подготовить\n" + plan.requirements,
    "Модули\n" + plan.modules.map((s, i) => i + 1 + ". " + s).join("\n"),
    "Результат\n" + plan.evidence,
    "Как проверить навык\n" + plan.demonstration,
    "До начала зафиксируем исходный пример и критерии успеха. При разборе сравним результат на похожей задаче и обсудим, где требуется решение человека.",
    "Первые два модуля доступны без регистрации. Каждый участник подаёт заявку на полную программу со своей почты. После приёмки пяти работ он может получить именной сертификат с QR-кодом.",
    "Демонстрационный образец сертификата\n" + school + sampleCertificate(plan.key),
    "Заявка\n" + school + "/apply?course=" + plan.key,
  ].join("\n\n");
}

export function TeamPlanner({ plans, initial }: { plans: Plan[]; initial: Selection }) {
  const [selection, setSelection] = useState(initial);
  const { course: key, hours: budget } = selection;
  const url = school + teamPath(selection) + "#result";
  function change(next: Selection) {
    setSelection(next);
    window.history.replaceState(null, "", teamPath(next) + "#plan");
  }
  const plan = plans.find((p) => p.key === key) ?? plans[0];
  const card = COURSE_LIST[plan.key];
  const sample = sampleCertificate(plan.key);
  return (
    <section data-academy={card.art} className={css.plan} id="plan">
      <div className={css.form}>
        <h2>План обучения</h2>
        <fieldset>
          <legend>Что поручить сотруднику?</legend>
          <div className={css.choices}>
            {plans.map((p) => (
              <button
                type="button"
                key={p.key}
                aria-pressed={plan.key === p.key}
                onClick={() => change({ ...selection, course: p.key })}
              >
                {p.goal}
                {plan.key === p.key && <CheckCircle2 size={18} />}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Сколько часов в неделю выделить?</legend>
          <div className={css.hours}>
            {WEEKLY_HOURS.map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={budget === n}
                onClick={() => change({ ...selection, hours: n })}
              >
                {n} ч
              </button>
            ))}
          </div>
        </fieldset>
        <p className={css.hint}>
          Обучение сейчас бесплатное. Подписки на внешние инструменты оплачиваются отдельно, если они понадобятся.
        </p>
      </div>
      <article className={css.output} id="result" aria-labelledby="result-title">
        <span className="sr-only" role="status" aria-atomic="true">
          {card.title}, {budget} ч в неделю, около {studyWeeks(plan.minutes, budget)} нед.
        </span>
        <div className={css.brand}>
          <Image alt="" width={164} height={96} src={courseImage(plan.key)} sizes="(max-width:620px) 84vw, 104px" />
          <div>
            <h3 id="result-title">{card.title}</h3>
            <p>{plan.role}</p>
          </div>
        </div>
        <div className={css.estimate}>
          <Clock3 size={19} />
          <b>Около {studyWeeks(plan.minutes, budget)} нед.</b>
          <span>{plan.hours.join("–")} ч на человека</span>
        </div>
        <p className={css.hint}>
          Расчёт для {budget} ч в неделю с учётом практики. Заложите дополнительное время на обратную связь и исправления.
        </p>
        <h4>Что покажет сотрудник</h4>
        <p>{plan.evidence}</p>
        <h4>Как проверить навык</h4>
        <p>{plan.demonstration}</p>
        <details className={css.sample}>
          <summary>
            <Award size={20} aria-hidden />
            Образец сертификата
            <ChevronDown size={17} aria-hidden />
          </summary>
          <p className={css.hint}>
            Именной сертификат доступен после приёмки пяти работ. Его QR-код открывает проверку выдачи. На образце
            код ведёт к программам школы.
          </p>
          <a href={sample} target="_blank" rel="noopener">
            <Image
              unoptimized
              width={1684}
              height={1190}
              alt={"Увеличить образец сертификата " + card.title + " в новой вкладке"}
              src={sample}
            />
          </a>
          <a className={css.sampleFile} href={sample} download>
            Скачать образец PNG
          </a>
        </details>
        <div className={css.actions}>
          <LessonFile
            label="Скачать план"
            value={exportPlan(plan, budget, url)}
            filename={"kitegrip-" + card.art + "-" + budget + "h.txt"}
          />
          <PlanLink key={url} url={url} />
          <Link
            className="kg-link inline-flex min-h-11 items-center gap-1 font-semibold"
            href={card.path}
            prefetch={false}
          >
            Программа <ArrowUpRight size={17} />
          </Link>
        </div>
      </article>
    </section>
  );
}
