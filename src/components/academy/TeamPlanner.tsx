"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2, Clock3 } from "lucide-react";
import { COURSE_LIST, courseImage } from "@/content/course-list";
import { studyWeeks, type Plan } from "@/content/academy/team";
import { LessonFile } from "./LessonFiles";
import css from "@/app/teams/Teams.module.css";

function exportPlan(plan: Plan, budget: number) {
  const card = COURSE_LIST[plan.key];
  return [
    "KiteGrip · План обучения команды",
    card.title + "\n" + plan.role,
    "Курс на сайте\nhttps://kitegrip.com" + card.path,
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
    "Заявка\nhttps://kitegrip.com/apply?course=" + plan.key,
  ].join("\n\n");
}

export function TeamPlanner({ plans }: { plans: Plan[] }) {
  const [key, choose] = useState("ENGINEERS");
  const [budget, setBudget] = useState(4);
  const plan = plans.find((p) => p.key === key) ?? plans[0];
  const card = COURSE_LIST[plan.key];
  return (
    <section data-academy={card.art} className={css.plan} id="plan">
      <div className={css.form}>
        <h2>План обучения</h2>
        <fieldset>
          <legend>Что поручить сотруднику?</legend>
          <div className={css.choices}>
            {plans.map((p) => (
              <button type="button" key={p.key} aria-pressed={plan.key === p.key} onClick={() => choose(p.key)}>
                {p.goal}
                {plan.key === p.key && <CheckCircle2 size={18} />}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Сколько часов в неделю выделить?</legend>
          <div className={css.hours}>
            {[2, 4, 6, 8].map((n) => (
              <button type="button" key={n} aria-pressed={budget === n} onClick={() => setBudget(n)}>
                {n} ч
              </button>
            ))}
          </div>
        </fieldset>
        <p className={css.hint}>
          Обучение сейчас бесплатное. Подписки на внешние инструменты оплачиваются отдельно, если они понадобятся.
        </p>
      </div>
      <article className={css.output} aria-live="polite" aria-atomic="true">
        <div className={css.brand}>
          <Image alt="" width={164} height={96} src={courseImage(plan.key)} sizes="(max-width:620px) 84vw, 104px" />
          <div>
            <h3>{card.title}</h3>
            <p>{plan.role}</p>
          </div>
        </div>
        <div className={css.estimate}>
          <Clock3 size={19} />
          <b>Около {studyWeeks(plan.minutes, budget)} нед.</b>
          <span>{plan.hours.join("–")} ч на человека</span>
        </div>
        <p className={css.hint}>
          Включены занятия и самостоятельная работа. Заложите дополнительное время на обратную связь и исправления.
        </p>
        <h4>Что покажет сотрудник</h4>
        <p>{plan.evidence}</p>
        <h4>Как проверить навык</h4>
        <p>{plan.demonstration}</p>
        <div className={css.actions}>
          <LessonFile
            label="Скачать план"
            value={exportPlan(plan, budget)}
            filename={"kitegrip-" + card.art + "-" + budget + "h.txt"}
          />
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
