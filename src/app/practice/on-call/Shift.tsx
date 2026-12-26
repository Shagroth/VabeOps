"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronLeft,
  CheckCircle2,
  CircleDot,
  Clock3,
  LibraryBig,
  Mail,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Target,
} from "lucide-react";
import { LessonFile } from "@/components/academy/LessonFiles";
import { scenarios, type IncidentId } from "@/content/academy/on-call/scenario";
import {
  evaluate,
  learning,
  ready,
  report,
  slots,
  startTurn,
  type Result,
  type Turn,
} from "@/content/academy/on-call/run";
import { Outbox, Retrieval, Signal, Transfer } from "./Decisions";
import css from "./Shift.module.css";

type Pick = (id: IncidentId) => void;
function Intro({ start }: { start: Pick }) {
  return (
    <>
      <div className={css.hero}>
        <div className={css.heroBody}>
          <span className={css.eyebrow}>
            <ChartNoAxesCombined size={20} /> Инженерный тренажёр
          </span>
          <h1>Дежурная смена</h1>
          <p>
            После релиза сервис замедлился. ИИ предлагает действовать сразу. Проверь его выводы и оставь следующей смене
            обоснованное решение.
          </p>
          <div className={css.facts}>
            <span>
              <Clock3 size={17} />
              5–8 минут
            </span>
            <span>
              <ShieldCheck size={17} />
              Без регистрации
            </span>
          </div>
        </div>
        <Image
          alt="Ночная смена у мониторов с графиками"
          src="/practice/on-call.webp"
          width={1672}
          height={941}
          sizes="(max-width:780px) 96vw, (max-width:1260px) 48vw, 650px"
          preload
        />
      </div>
      <div className={css.pick}>
        <h2>Выбери инцидент</h2>
        <p>У каждого инцидента свой разбор по восьми критериям. Начать можно с любого.</p>
        <div className={css.cases}>
          {Object.values(scenarios).map((s) => {
            const Icon = s.id === "payment" ? ReceiptText : Mail;
            return (
              <button key={s.id} type="button" onClick={() => start(s.id)}>
                <span className={css.icon}>
                  <Icon size={24} />
                </span>
                <span>
                  <small>
                    Смена {s.code} · {s.time[0]}
                  </small>
                  <strong>{s.title}</strong>
                  <span>
                    {s.id === "payment"
                      ? "Банк не ответил или подвела новая версия?"
                      : "Задержка затронула всех получателей?"}
                  </span>
                </span>
                <ArrowRight aria-hidden />
              </button>
            );
          })}
        </div>
        <p className={css.caption}>
          Все данные вымышлены. Ответы остаются на странице до её перезагрузки. Эта тренировка не влияет на сертификат.
        </p>
        <details className={css.guide}>
          <summary>Как провести разбор с тимлидом</summary>
          <p>
            Предложи коллеге пройти одну смену без подсказок, а после обсуждения — вторую. Сравните по отдельности
            работу с графиком, отбор материалов, защиту от повторной записи и расчёт доли. Спроси, как изменится решение
            при других исходных данных.
          </p>
          <p>
            В конце можно скачать текст с решениями и объяснениями. Чтобы сохранить первый разбор перед вторым, скачай
            его сразу. Общий балл описывает только этот опыт и не подтверждает квалификацию.
          </p>
          <Link href="/teams#plan">
            Подобрать программу для команды <ArrowUpRight size={17} />
          </Link>
        </details>
      </div>
    </>
  );
}

function Results({ run, other, start, home }: { run: Result; other: Result | null; start: Pick; home: () => void }) {
  const second = run.id === "payment" ? scenarios.mail : scenarios.payment;
  const both = other && other.id !== run.id;
  const count = (r: Result, n: number) => r.parts[n].measures.filter((m) => m.ok).length;
  const file = both ? report(other) + "\n\n———\n\n" + report(run) : report(run);
  return (
    <>
      <div className={css.finished}>
        <div>
          <span className={css.eyebrow}>
            <Target size={18} />
            Смена {scenarios[run.id].code} · {run.title}
          </span>
          <h1>Разбор решений</h1>
          <p>Обсуди с тимлидом ещё одно условие. {run.change}</p>
          <LessonFile
            label={both ? "Скачать оба разбора" : "Скачать разбор"}
            value={file}
            filename={both ? "kitegrip-two-shifts.txt" : "kitegrip-" + run.id + ".txt"}
          />
        </div>
        <div className={css.score} role="status">
          <b>
            {run.points} из {run.possible}
          </b>
          проверок пройдено
        </div>
      </div>
      <div className={css.overview}>
        <h2>{both ? "Сравнение двух смен" : "Что получилось"}</h2>
        {both && <p>Это два разных набора условий. Сравни решения по каждому навыку.</p>}
        <div className={css.marks}>
          {run.parts.map((part, i) => (
            <a key={part.name} href={"#part-" + i}>
              <strong>{part.name}</strong>
              {both && (
                <span>
                  Смена {scenarios[other.id].code} · {count(other, i)} из 2
                </span>
              )}
              <span>
                Смена {scenarios[run.id].code} · {count(run, i)} из 2
              </span>
              <div aria-hidden>
                <b style={{ width: count(run, i) * 50 + "%" }} />
              </div>
            </a>
          ))}
        </div>
      </div>
      <div className={css.review}>
        {run.parts.map((part, i) => (
          <section key={part.name} id={"part-" + i} className={css.panel}>
            <span className={css.eyebrow}>
              0{i + 1} · {part.name}
            </span>
            {part.measures.map((item) => (
              <div className={css.measure} key={item.name}>
                <h3>{item.name}</h3>
                <span className={css.status} data-pass={item.ok}>
                  {item.ok ? <CheckCircle2 size={17} aria-hidden /> : <CircleDot size={17} aria-hidden />}
                  {item.ok ? "Выполнено" : "Стоит разобрать"}
                </span>
                <p>
                  <b>Твоё решение</b> · {item.value}
                </p>
                <p>{item.explain}</p>
              </div>
            ))}
            <Link href={learning[i].path} prefetch={false} className={css.related}>
              <LibraryBig size={21} aria-hidden />
              <span>
                {learning[i].topic}
                <small>{learning[i].title} · Первый модуль</small>
              </span>
              <ArrowUpRight size={17} aria-hidden />
            </Link>
          </section>
        ))}
      </div>
      {run.note && (
        <aside className={css.note}>
          <strong>Твоё обоснование</strong>
          <p>{run.note}</p>
        </aside>
      )}
      <div className={css.closing}>
        <div>
          <h2>{both ? "Ещё одна попытка" : "Попробуй другие условия"}</h2>
          <p>
            Вторая смена в этой вкладке даст сравнение. Повтор заменяет прошлую попытку по тому же инциденту. Скачай
            разбор, если хочешь его сохранить.
          </p>
        </div>
        <div className={css.buttons}>
          <button type="button" className={css.primary} onClick={() => start(second.id)}>
            Смена {second.code} · {second.title}
            <ArrowRight size={19} aria-hidden />
          </button>
          <button type="button" className={css.secondary} onClick={() => start(run.id)}>
            <RotateCcw size={18} aria-hidden />
            Повторить эту смену
          </button>
          <button type="button" className={css.reset} onClick={home}>
            Закончить и очистить ответы
          </button>
        </div>
      </div>
      <Link className={css.all} href="/teams#plan">
        Выбрать обучение для команды <ArrowUpRight size={17} aria-hidden />
      </Link>
    </>
  );
}
const steps = [Signal, Retrieval, Outbox, Transfer];
const headings = ["Проверь вывод ИИ", "Выбери инструкцию", "Уточни исход записи", "Собери сводку"];
const hints = [
  "Выбери минуту на графике и вывод по двум версиям.",
  "Реши, передавать ли инструкцию. После изменения фильтров сделай выбор заново.",
  "Заверши работу с учебным журналом.",
  "Введи долю и выбери следующую проверку.",
];
export function Shift() {
  const [incident, setIncident] = useState<IncidentId>("payment");
  const [stage, step] = useState(-1);
  const [turn, setTurn] = useState<Turn>(startTurn);
  const [saved, save] = useState<Partial<Record<IncidentId, Result>>>({});
  const focus = useRef<HTMLDivElement>(null);
  const initial = useRef(true);
  const s = scenarios[incident];
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    const title = focus.current?.querySelector("h1");
    title?.setAttribute("tabindex", "-1");
    title?.focus({ preventScroll: true });
    focus.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [stage]);
  function start(id: IncidentId) {
    setIncident(id);
    setTurn(startTurn());
    step(0);
  }
  function update(p: Partial<Turn>) {
    setTurn((old) => ({ ...old, ...p }));
  }
  function finish() {
    if (!ready(s, turn, stage)) return;
    if (stage === 3) save({ ...saved, [incident]: evaluate(s, turn) });
    step(stage + 1);
  }
  const Body = steps[stage];
  const run = saved[incident];
  const good = ready(s, turn, stage);
  return (
    <div className={css.wrap} ref={focus}>
      {stage === -1 ? (
        <Intro start={start} />
      ) : stage === 4 && run ? (
        <Results
          run={run}
          start={start}
          other={saved[incident === "payment" ? "mail" : "payment"] ?? null}
          home={() => {
            save({});
            setTurn(startTurn());
            step(-1);
          }}
        />
      ) : (
        <div>
          <div className={css.top}>
            <div>
              <span className={css.eyebrow}>
                Дежурная смена · {s.title} · {stage + 1} из 4
              </span>
              <h1>{headings[stage]}</h1>
            </div>
            <ol className={css.trail} aria-label="Этапы смены">
              {slots.map((x, i) => (
                <li key={x} aria-current={i === stage ? "step" : undefined} data-past={i < stage}>
                  <span>{i < stage ? <CheckCircle2 size={16} aria-hidden /> : i + 1}</span>
                  {x}
                </li>
              ))}
            </ol>
          </div>
          <Body s={s} t={turn} update={update} />
          <div className={css.next}>
            <button type="button" className={css.reset} onClick={() => step(stage - 1)}>
              <ChevronLeft size={17} aria-hidden />
              {stage === 0 ? "Выбрать другой случай" : "Назад"}
            </button>
            <span className={css.caption} id="next-step" role="status">
              {!good ? hints[stage] : stage === 3 ? "Разбор можно скачать на следующем экране." : "Решение выбрано."}
            </span>
            <button
              type="button"
              className={css.primary}
              aria-describedby="next-step"
              disabled={!good}
              onClick={finish}
            >
              {stage === 3 ? "Получить разбор" : "Продолжить"}
              <ArrowRight size={19} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
