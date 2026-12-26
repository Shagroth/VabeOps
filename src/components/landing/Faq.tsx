import type { CSSProperties } from "react";
import { Reveal } from "@/components/motion/Reveal";

const FAQ = [
  {
    q: "С чего начать, если я ещё не работал с ИИ?",
    a: "В First Flight разберёшь, как поставить первую задачу и проверить ответ. Если ближе работа с интерфейсами, можно сразу начать KiteGrip for Designers. Для обоих курсов не нужен код.",
  },
  {
    q: "Чем отличаются инженерные курсы?",
    a: "Engineers посвящён ежедневной работе с агентом. На AI Engineering ты научишься измерять качество и стоимость. В RAG Engineering соберёшь поиск по документам, а на Production AI Agents отработаешь отказы и выпуск агента.",
  },
  {
    q: "Какие инструменты понадобятся?",
    a: "У каждого курса свой список на странице программы. Для встроенных тренажёров достаточно браузера. В каждом курсе есть архив для самостоятельной работы. Для лабораторий по программированию понадобится Node.js 22 или новее.",
  },
  {
    q: "Сколько времени занимает обучение?",
    a: "В каждом курсе пять модулей. Уроки и практику можно проходить в своём темпе. На странице курса указаны отдельные оценки времени на занятия и самостоятельную работу.",
  },
  {
    q: "Сколько стоит курс?",
    a: "Сейчас обучение бесплатное. Первые два модуля каждого курса доступны без регистрации. Если выберешь платный внешний инструмент, его подписку оплачиваешь самостоятельно.",
  },
  {
    q: "Как получить доступ и сертификат?",
    a: "Выбери курс и оставь заявку. После зачисления пришлём ссылку на кабинет. Когда приняты все пять практических работ курса, можно получить именной PDF с QR-кодом для проверки.",
  },
];

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function Faq() {
  return (
    <section id="faq" className="kg-anchor border-t border-hairline">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-20 sm:px-8">
        <Reveal>
          <h2 className="text-[clamp(36px,4.4vw,60px)] font-extrabold leading-none tracking-[-0.035em]">
            Частые вопросы
          </h2>
        </Reveal>
        <Reveal mode="children" className="grid gap-x-12 md:grid-cols-2">
          {FAQ.map((item, i) => (
            <div key={item.q} className="kg-item border-t border-hairline-strong py-[22px]" style={step(i)}>
              <h3 className="text-lg font-bold">{item.q}</h3>
              <p className="mt-2 text-[15px] text-graphite-soft">{item.a}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
