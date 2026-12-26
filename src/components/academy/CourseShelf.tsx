"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  Code2,
  Compass,
  DraftingCompass,
  Gauge,
  Leaf,
  LibraryBig,
  Search,
  Telescope,
} from "lucide-react";
import { COURSE_KEYS, COURSE_LIST, courseImage, type CourseKey } from "@/content/course-list";
import css from "./CourseShelf.module.css";

const showcase: CourseKey[] = [
  "ENGINEERS",
  "FIRST_FLIGHT",
  "DESIGNERS",
  "AI_ENGINEERING",
  "RAG_ENGINEERING",
  "PRODUCTION_AGENTS",
];
const levels = ["Все уровни", "Старт", "Практика", "Продвинутый"];
const glyph = {
  ENGINEERS: Code2,
  FIRST_FLIGHT: Leaf,
  DESIGNERS: DraftingCompass,
  AI_ENGINEERING: Gauge,
  RAG_ENGINEERING: Search,
  PRODUCTION_AGENTS: Telescope,
};

export function CourseShelf({ main = false }: { main?: boolean }) {
  const [filter, setFilter] = useState(levels[0]);
  const visible = showcase.filter((key) => filter === levels[0] || COURSE_LIST[key].level === filter);
  const Title = main ? "h1" : "h2";
  const CardTitle = main ? "h2" : "h3";
  return (
    <section className={css.section} id="courses">
      <div className={css.title}>
        <div>
          <span className={css.eyebrow}>
            <LibraryBig size={17} />
            Школа KiteGrip
          </span>
          <Title>{main ? "Курсы по работе с ИИ" : "Выбери свой курс"}</Title>
          <p>В каждом курсе пять модулей. Первые два можно пройти прямо сейчас без регистрации.</p>
        </div>
        <a className={css.help} href="#program">
          <Compass size={19} />
          Подобрать по задаче
        </a>
      </div>
      <div role="group" aria-label="Уровень курса" className={css.filters}>
        {levels.map((level) => (
          <button type="button" key={level} aria-pressed={filter === level} onClick={() => setFilter(level)}>
            {level}
            <span>
              {level === levels[0] ? showcase.length : showcase.filter((k) => COURSE_LIST[k].level === level).length}
            </span>
          </button>
        ))}
      </div>
      <div className={css.cards} aria-live="polite">
        {visible.map((key, i) => {
          const course = COURSE_LIST[key],
            Icon = glyph[key];
          return (
            <article className={css.card} key={key} data-academy={course.art}>
              <Link href={course.path} className={css.link} prefetch={false}>
                <div className={css.art}>
                  <Image
                    src={courseImage(key)}
                    alt={course.illustration}
                    width={1672}
                    height={941}
                    sizes="(max-width:680px) 96vw, (max-width:1040px) 47vw, 390px"
                    loading={main && i < 3 ? "eager" : "lazy"}
                  />
                </div>
                <div className={css.body}>
                  <div className={css.meta}>
                    <span>
                      <Icon size={15} />
                      {course.level}
                    </span>
                    <span>5 модулей</span>
                  </div>
                  <CardTitle>{course.title}</CardTitle>
                  <p>{course.promise}</p>
                </div>
              </Link>
              <div className={css.bottom}>
                <Link href={course.path} prefetch={false} aria-label={"Программа " + course.title}>
                  Программа <ArrowUpRight size={17} />
                </Link>
                <Link href={course.path + "/1"} prefetch={false} aria-label={"Начать " + course.title}>
                  Начать <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function CourseGuide() {
  const [key, setKey] = useState<CourseKey>("FIRST_FLIGHT");
  const course = COURSE_LIST[key];
  return (
    <section id="program" data-academy={course.art} className={css.guide}>
      <div className={css.selector}>
        <span className={css.eyebrow}>
          <Compass size={18} />
          Выбор по задаче
        </span>
        <h2>Чему хочешь научиться?</h2>
        <div role="group" aria-label="Цель обучения" className={css.goals}>
          {COURSE_KEYS.map((k) => {
            const Icon = glyph[k];
            return (
              <button key={k} type="button" aria-pressed={key === k} onClick={() => setKey(k)}>
                <Icon size={18} />
                {COURSE_LIST[k].focus}
                {key === k && <Check size={16} className={css.tick} />}
              </button>
            );
          })}
        </div>
      </div>
      <article aria-live="polite" className={css.answer}>
        <div className={css.smallArt}>
          <Image
            alt={course.illustration}
            src={courseImage(key)}
            width={1672}
            height={941}
            sizes="(max-width:680px) 92vw, 390px"
          />
        </div>
        <div className={css.recommend}>
          <h3>{course.title}</h3>
          <h4>
            <BriefcaseBusiness size={16} />
            Твой проект
          </h4>
          <p>{course.project}</p>
          <h4>
            <BookOpen size={16} />
            Что понадобится
          </h4>
          <p>{course.needs}</p>
          <Link href={course.path} prefetch={false}>
            Посмотреть программу <ArrowRight size={17} />
          </Link>
        </div>
      </article>
    </section>
  );
}
