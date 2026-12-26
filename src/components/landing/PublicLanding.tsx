import Link from "next/link";
import { Faq } from "@/components/landing/Faq";
import { TeamBanner } from "@/components/academy/TeamBanner";
import type { CSSProperties } from "react";
import { CourseGuide, CourseShelf } from "@/components/academy/CourseShelf";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { HeroSky } from "./HeroSky";
import { ApplyForm } from "@/components/ApplyForm";
import { Reveal } from "@/components/motion/Reveal";
import { CONTRACT_FIELDS, DEMO_COURSE_META } from "@/content/demo-course";
import { signIn } from "@/auth";

const PRINCIPLES = [
  {
    title: "Сначала опиши нужный результат",
    detail:
      "Для дизайнера это запись на занятие, которую гость может подтвердить. Для инженера — изменение, которое проходит тесты.",
  },
  {
    title: "Проверь на неудобном примере",
    detail: "Переставь документы в выдаче. Уменьши ширину экрана. Посмотри, как поведёт себя агент при потере ответа.",
  },
  {
    title: "Сохрани след решения",
    detail: "Запиши, что выбрал, какую альтернативу отбросил и при каких условиях вернёшься к ней.",
  },
  {
    title: "Определи границы для ИИ",
    detail: "Реши, где хватит подсказки, когда нужно подтверждение и какие действия останутся у человека.",
  },
];

const HOW_IT_WORKS = [
  { title: "Уроки в своём темпе", detail: "Разбираешь инцидент, принимаешь решение и сверяешь его с объяснением." },
  {
    title: "Практика на своей задаче",
    detail: "Пишешь контракт, настраиваешь инструмент или собираешь план проверки.",
  },
  { title: "Доска работ", detail: "Видишь, что предстоит сделать, что уже проверяют и где нужна доработка." },
  {
    title: "Разбор по критериям",
    detail: "Получаешь комментарий к решению. Для каждой версии можно отдельно разрешить проверку ИИ-агентом.",
  },
  {
    title: "Именной сертификат",
    detail: "Когда все пять работ приняты, скачиваешь PDF. Тимлид или HR сможет проверить его по QR-коду.",
  },
];

/** The demo module calls field 05 «Права»; on the landing card it also names what the field guards. */
const CONTRACT_LABELS: Partial<Record<(typeof CONTRACT_FIELDS)[number]["key"], string>> = {
  permissions: "Права и review gates",
};

const CONTAINER = "mx-auto max-w-[1280px] px-5 sm:px-8";
const H2 = "text-[clamp(36px,4.4vw,60px)] font-extrabold leading-none tracking-[-0.035em]";
const EYEBROW = "font-mono text-sm uppercase tracking-[0.1em]";
const NUM = "font-mono text-[15px] text-string";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

function Arrow() {
  return (
    <span aria-hidden="true" className="kg-arrow">
      →
    </span>
  );
}

export function PublicLanding() {
  return (
    <div className="flex flex-1 flex-col bg-paper text-[17px] leading-normal text-graphite">
      <Header />

      <main id="main-content">
        {/* 1 — Hero */}
        <section
          className={`${CONTAINER} grid items-center gap-14 pb-20 pt-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:pb-[88px] lg:pt-[72px]`}
        >
          <div className="flex flex-col gap-7">
            <span className={`kg-rise ${EYEBROW} text-graphite-muted`} style={step(0)}>
              Школа работы с ИИ
            </span>
            <h1 lang="en" className="text-[clamp(44px,6.4vw,92px)] font-extrabold leading-[0.95] tracking-[-0.045em]">
              <span className="kg-line" style={step(0)}>
                <span>Let it fly.</span>
              </span>
              <span className="kg-line" style={step(1)}>
                <span>Keep your grip.</span>
              </span>
            </h1>
            <p
              className="kg-rise text-[clamp(22px,2.4vw,30px)] font-semibold leading-tight tracking-[-0.01em]"
              style={step(3)}
            >
              ИИ летит быстро. Хватка — <span className="text-string">твоя</span>.
            </p>
            <p className="kg-rise max-w-[34em] text-[19px] leading-[1.6] text-graphite-soft" style={step(4)}>
              Учись работать с ИИ на проектах. Спроектируй интерфейс, собери поиск по документам или научи агента
              помогать дежурной смене.
            </p>
            <div className="kg-rise flex flex-wrap gap-3.5" style={step(5)}>
              <Link
                href="#courses"
                className="kg-btn inline-flex min-h-14 items-center gap-2 rounded-full bg-signal px-[30px] font-semibold text-signal-ink hover:bg-sky-deep"
              >
                Выбрать курс <Arrow />
              </Link>
              <Link
                href="#program"
                className="kg-btn inline-flex min-h-14 items-center rounded-full border-[1.5px] border-graphite px-[29px] font-semibold hover:bg-ink hover:text-ink-foreground"
              >
                Подобрать по задаче
              </Link>
            </div>
            <p className="kg-rise font-mono text-sm text-graphite-muted" style={step(6)}>
              6 курсов · 12 открытых модулей · именной сертификат за практику
            </p>
          </div>

          <HeroSky />
        </section>

        <CourseShelf />
        <CourseGuide />
        <TeamBanner />

        {/* Practice principles */}
        <section className="border-t border-hairline">
          <div className={`${CONTAINER} flex flex-col gap-12 py-24`}>
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <h2 className={`${H2} max-w-[13em]`}>За что отвечаешь ты</h2>
              <p className="max-w-[30em] text-graphite-soft">
                На каждом курсе ты разбираешь рабочую ситуацию, проверяешь решение в тренажёре и сохраняешь результат
                для своей задачи.
              </p>
            </Reveal>

            <Reveal mode="children" className="relative grid lg:grid-cols-2 lg:gap-x-12">
              <span aria-hidden="true" className="kg-rule absolute inset-x-0 top-0 h-[1.5px] bg-graphite" />
              {PRINCIPLES.map((item, i) => (
                <article
                  key={item.title}
                  className="kg-item grid grid-cols-[44px_1fr] gap-x-4 border-b border-hairline pb-9 pt-8 sm:grid-cols-[72px_1fr] sm:gap-x-5"
                  style={step(i + 1)}
                >
                  <span className={NUM}>0{i + 1}</span>
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-[23px] font-bold leading-tight tracking-[-0.015em]">{item.title}</h3>
                    <p className="text-graphite-soft">{item.detail}</p>
                  </div>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Contract exercise */}
        <section id="contract" className="kg-anchor bg-ink text-ink-foreground">
          <div className={`${CONTAINER} grid items-center gap-14 py-[104px] lg:grid-cols-2`}>
            <Reveal className="flex flex-col gap-6">
              <span className={`${EYEBROW} text-sky-on-ink`}>Демо-модуль · бесплатно · без регистрации</span>
              <h2 className="text-[clamp(40px,5vw,68px)] font-extrabold leading-[0.98] tracking-[-0.04em]">
                Сначала контракт.
                <br />
                Потом — агент.
              </h2>
              <p className="max-w-[30em] text-[19px] leading-[1.6] text-ink-muted">
                Агент ускоряет всё, в том числе неверно понятую задачу. За {DEMO_COURSE_META.duration} соберёшь свой
                Agent Task Contract и заберёшь его в работу в Markdown.
              </p>
              <Link
                href="/demo-course/task-contract"
                className="kg-btn inline-flex min-h-14 items-center gap-2 self-start rounded-full bg-paper px-[30px] font-semibold text-ink hover:bg-signal hover:text-signal-ink"
              >
                Начать демо-модуль <Arrow />
              </Link>
            </Reveal>

            <Reveal
              mode="children"
              className="relative rounded-[28px] border border-ink-line bg-ink-raised py-8 pl-16 pr-8 font-mono"
            >
              <svg
                viewBox="0 0 40 400"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute bottom-7 left-4 top-7 h-[calc(100%-56px)] w-10"
              >
                <path
                  className="kg-thread"
                  pathLength={1}
                  d="M20 0 C 6 60, 34 120, 20 200 C 8 270, 32 330, 20 400"
                  fill="none"
                  stroke="var(--string)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="kg-item mb-5 text-[13px] text-sky-on-ink" style={step(0)}>
                agent-task-contract.md
              </div>
              <ol className="flex flex-col gap-3.5 text-base">
                {CONTRACT_FIELDS.map((field, i) => {
                  const last = i === CONTRACT_FIELDS.length - 1;
                  return (
                    <li key={field.key} className="kg-item flex gap-4" style={step(i + 2)}>
                      <span aria-hidden="true" className="text-[#8a93a8]">
                        {field.number}
                      </span>
                      <span className={last ? "text-string" : undefined}>
                        {CONTRACT_LABELS[field.key] ?? field.title}
                        {last && (
                          <span aria-hidden="true" className="kg-caret">
                            _
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p
                className="kg-item mt-6 border-t border-ink-line pt-[18px] text-[13px] leading-[1.6] text-ink-muted"
                style={step(CONTRACT_FIELDS.length + 3)}
              >
                «Весь репозиторий, если понадобится». Понадобится. Всегда.
              </p>
            </Reveal>
          </div>
        </section>

        {/* 6 — Practice and feedback */}
        <section id="practice" className={`kg-anchor ${CONTAINER} flex flex-col gap-12 py-[104px]`}>
          <Reveal>
            <h2 className={`${H2} max-w-[12em]`}>Как устроены практика и обратная связь</h2>
          </Reveal>
          <Reveal as="ol" mode="children" className="grid gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
            {HOW_IT_WORKS.map((item, i) => {
              const last = i === HOW_IT_WORKS.length - 1;
              return (
                <li key={item.title} className="flex flex-col gap-[18px]">
                  <span
                    aria-hidden="true"
                    className={`kg-rule h-[1.5px] ${last ? "bg-string" : "bg-graphite"}`}
                    style={step(i * 2)}
                  />
                  <div className="kg-item flex flex-col gap-2.5" style={step(i * 2 + 1)}>
                    <span className={`font-mono text-sm ${last ? "text-string" : "text-graphite-muted"}`}>
                      0{i + 1}
                    </span>
                    <h3 className="text-xl font-bold leading-snug">{item.title}</h3>
                    <p className="text-[15px] text-graphite-soft">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </Reveal>
        </section>

        {/* 7 — FAQ */}
        <Faq />

        {/* 8 — Apply and sign-in */}
        <section id="apply" className="kg-anchor relative overflow-hidden bg-signal text-white">
          <svg
            viewBox="0 0 400 640"
            aria-hidden="true"
            className="kg-drift pointer-events-none absolute -right-10 top-6 h-[560px] w-[440px] opacity-[0.16]"
          >
            <path d="M200 40 Q206 104 250 110 Q206 116 200 210 Q194 116 150 110 Q194 104 200 40 Z" fill="#ffffff" />
            <path
              d="M200 210 C 110 320, 300 400, 200 480 C 130 536, 220 570, 200 596"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
            />
          </svg>

          <div className={`${CONTAINER} relative grid items-start gap-14 py-[104px] lg:grid-cols-2`}>
            <Reveal className="flex flex-col gap-6">
              <span className={`${EYEBROW} text-sky-soft`}>Заявка на курс</span>
              <h2 className="text-[clamp(40px,5vw,68px)] font-extrabold leading-[0.98] tracking-[-0.04em]">
                Запишись на курс
              </h2>
              <p className="max-w-[26em] text-[19px] leading-[1.6] text-[#e8eeff]">
                Выбери курс и расскажи, с какой задачей приходишь. После зачисления пришлём ссылку на email.
              </p>
              <ul className="flex flex-col gap-2 font-mono text-sm text-sky-soft">
                <li>— бесплатно</li>
                <li>— пять модулей в своём темпе</li>
                <li>— с обратной связью по каждой работе</li>
              </ul>

              <div id="signin" className="kg-anchor mt-6 flex flex-col gap-3 border-t border-white/30 pt-7">
                <p className="max-w-[30em] text-[15px] text-[#e8eeff]">
                  Уже учишься? Введи email, и мы пришлём ссылку на твою доску.
                </p>
                <form
                  action={async (formData) => {
                    "use server";
                    await signIn("resend", { email: formData.get("email") });
                  }}
                  className="flex max-w-md flex-wrap gap-2"
                >
                  <label className="sr-only" htmlFor="signin-email">
                    Email для входа
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="min-h-12 min-w-0 flex-1 rounded-full border-[1.5px] border-white/60 bg-transparent px-5 text-base text-white placeholder:text-sky-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  />
                  <button
                    type="submit"
                    className="kg-btn inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-semibold text-ink hover:bg-ink hover:text-ink-foreground focus-visible:outline-white"
                  >
                    Войти <Arrow />
                  </button>
                </form>
              </div>
            </Reveal>

            <Reveal delay={120} className="rounded-[28px] bg-paper p-6 text-graphite sm:p-8">
              <ApplyForm />
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
