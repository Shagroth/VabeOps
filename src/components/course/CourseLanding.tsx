import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CirclePlay,
  Clock3,
  FlaskConical,
  LockKeyhole,
  NotebookPen,
  Route,
} from "lucide-react";
import { Notebook } from "@/components/academy/Notebook";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { isPublicCourseModule, type CourseDefinition } from "@/content/course-catalog";
import { COURSE_LIST, courseImage, type CourseKey } from "@/content/course-list";
import css from "./CourseLanding.module.css";

const directions: Record<CourseKey, [string, string][]> = {
  ENGINEERS: [
    [
      "Platform и DevOps",
      "Задай границы агенту в работе с инфраструктурой и проверь предложенные изменения до применения.",
    ],
    ["SRE", "Разбери инцидент по наблюдениям и отдели гипотезы агента от подтверждённых причин."],
    ["Разработка", "Подготовь изменение API, тесты и набор условий, которые проверит другой инженер."],
  ],
  FIRST_FLIGHT: [
    ["Первый запрос", "Разберись, что умеет чат и откуда берутся уверенные ошибки."],
    ["Рабочие задачи", "Преврати заметки со встречи в черновик, который легко сверить с исходником."],
    ["Следующий шаг", "Реши, какие задачи стоит передавать помощнику и сколько времени ты экономишь."],
  ],
  AI_ENGINEERING: [
    ["Базовое правило", "Сравни два способа сортировки обращений на одном наборе и оцени цену пропущенной аварии."],
    ["Проверка ответа", "Исправь JSON и найди случай, где настоящая цитата приводит к неправильному выводу."],
    [
      "Экономика запуска",
      "Выбери порог для дежурной смены, рассчитай стоимость и долю ответов, которые пришли вовремя.",
    ],
  ],
  RAG_ENGINEERING: [
    ["Поисковая выдача", "Проверь, почему одно и то же обращение получает разные ответы при перестановке документов."],
    ["Доказательства", "Собери важные условия и исключения в ограниченном контексте. Проверь каждую цитату."],
    ["Приёмка системы", "Оцени отдельно вопросы с ответом и без него. Покажи, где система теряет нужную инструкцию."],
  ],
  PRODUCTION_AGENTS: [
    ["Контроллер", "Ограничь цикл принятия решений и дай оператору понятный путь, если данных нет."],
    ["Надёжность", "Потеряй подтверждение записи на локальном стенде. Проверь, что повтор не создаёт дубль."],
    ["Выпуск", "Найди задержку на трассировке, сравни группы пилота и отрепетируй выключение новых действий."],
  ],
  DESIGNERS: [
    ["Бриф", "Отдели наблюдения от предположений и сравни два пути гостя мастерской к одному результату."],
    ["Интерфейс", "Собери прототип записи. Проверь контраст, клавиатурный фокус и путь при потере места."],
    ["Защита проекта", "Разбери результаты проверки и подготовь макет с правилами приёмки для разработчика."],
  ],
};

function duration(course: CourseDefinition, field: "guidedMinutes" | "practiceMinutes") {
  const hours = (i: number) => Math.round(course.modules.reduce((total, m) => total + m[field][i], 0) / 60);
  const a = hours(0),
    b = hours(1);
  return (a === b ? a : a + "–" + b) + " ч";
}

export function CourseLanding({ course }: { course: CourseDefinition }) {
  const card = COURSE_LIST[course.key];
  const apply = "/apply?course=" + course.key;
  const start = course.path + "/1";
  return (
    <div className={css.page}>
      <Header course={course.key} />
      <main id="main-content" data-academy={card.art}>
        <div className={css.wrap}>
          <nav className={css.crumb} aria-label="Путь по сайту">
            <Link href="/learn">Все курсы</Link>
            <ChevronRight size={15} />
            <span>{card.title}</span>
          </nav>
          <section className={css.hero}>
            <div>
              <div className={css.level}>
                <span>{card.level}</span>
                {card.audience}
              </div>
              <h1>{card.title}</h1>
              <p>{card.promise}</p>
              <div className={css.actions}>
                <Link href={start} className={css.primary}>
                  <CirclePlay size={20} />
                  Начать бесплатно
                </Link>
                <Link href={apply} className={css.outline}>
                  Подать заявку
                </Link>
              </div>
              <small>Модули 1 и 2 открыты без регистрации</small>
            </div>
            <div className={css.cover}>
              <Image
                src={courseImage(course.key)}
                alt={card.illustration}
                width={1672}
                height={941}
                sizes="(max-width:880px) 96vw, 590px"
                loading="eager"
              />
            </div>
          </section>
          <ul className={css.facts}>
            <li>
              <BookOpen />
              <div>
                <b>{course.modules.length} модулей</b>
                <span>В своём темпе</span>
              </div>
            </li>
            <li>
              <Clock3 />
              <div>
                <b>{duration(course, "guidedMinutes")}</b>
                <span>Уроки и лаборатории</span>
              </div>
            </li>
            <li>
              <NotebookPen />
              <div>
                <b>{duration(course, "practiceMinutes")}</b>
                <span>Самостоятельная работа</span>
              </div>
            </li>
            <li>
              <Award />
              <div>
                <b>Сертификат</b>
                <span>После 5 принятых работ</span>
              </div>
            </li>
          </ul>

          <section className={css.outcome}>
            <div>
              <span className={css.label}>
                <FlaskConical size={18} />
                Итоговый проект
              </span>
              <h2>{card.project}</h2>
            </div>
            <div className={css.requirements}>
              <b>Что понадобится</b>
              <p>{card.needs}</p>
            </div>
          </section>
          <div className={css.examples}>
            {directions[course.key].map(([title, body], i) => (
              <article key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>

          <section className={css.program} id="program">
            <div className={css.head}>
              <div>
                <span className={css.label}>
                  <Route size={18} />
                  Твоя программа
                </span>
                <h2>Пять модулей</h2>
              </div>
              <p>
                В каждом есть тренажёр, четыре урока со схемами и вопросами, лаборатория и самостоятельное задание.
                Время указано ориентировочно.
              </p>
            </div>
            <ol className={css.list}>
              {course.modules.map((m) => {
                const open = isPublicCourseModule(course, m.number);
                return (
                  <li key={m.number}>
                    <Link className={css.unit} href={course.path + "/" + m.number} prefetch={false} data-open={open}>
                      <span className={css.number}>0{m.number}</span>
                      <div>
                        <div className={css.line}>
                          <h3>{m.shortTitle}</h3>
                          <span className={css.badge}>
                            {open ? (
                              <>
                                <CirclePlay size={15} />
                                Открыт
                              </>
                            ) : (
                              <>
                                <LockKeyhole size={13} />В кабинете
                              </>
                            )}
                          </span>
                        </div>
                        <p>{m.dek}</p>
                        <div className={css.detail}>
                          <span>
                            <Clock3 size={15} />
                            {m.guidedMinutes.join("–")} мин
                          </span>
                          <span>
                            <NotebookPen size={15} />
                            {m.artifactName}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight className={css.arr} size={23} aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>

          <Notebook course={course.key} />

          <section className={css.finish}>
            <div className={css.endCopy}>
              <span className={css.label}>
                <Award size={19} />
                Практика и сертификат
              </span>
              <h2>Как получить разбор работы</h2>
              <p>
                После зачисления в кабинете появится доска практики. В зависимости от потока модули откроются сразу или
                по очереди. Отправляй решения, читай комментарии и вноси правки. Проверку ИИ можно разрешить отдельно
                для каждой отправки.
              </p>
              <p>
                Когда все пять работ приняты, получишь именной сертификат KiteGrip. На нём есть QR-код для проверки.
              </p>
              <Link href={apply} className={css.primary}>
                Подать заявку на курс <ArrowRight size={17} />
              </Link>
            </div>
            <div className={css.rubric}>
              <h3>Критерии проверки</h3>
              {course.scoring.map((item) => (
                <div key={item.label}>
                  <CheckCircle2 size={17} />
                  <div>
                    <b>{item.label}</b>
                    <p>{item.detail}</p>
                  </div>
                  <b>{item.points} б.</b>
                </div>
              ))}
              <small>
                {course.key === "ENGINEERS"
                  ? "В первом модуле решение принимается без баллов. В остальных проходной балл"
                  : "Проходной балл"}{" "}
                — {course.passScore} из 20.
              </small>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
