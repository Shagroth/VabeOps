import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, CalendarClock, Download, FileCheck2, Users } from "lucide-react";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { TeamPlanner } from "@/components/academy/TeamPlanner";
import { TEAM_ORDER, TEAM_PROGRAMME, teamPlan } from "@/content/academy/team";
import { getCourse } from "@/content/course-catalog";
import css from "./Teams.module.css";

const title = "Курсы по ИИ для команд";
const description =
  "Выберите задачу для сотрудника, оцените нагрузку и скачайте план обучения. Шесть программ KiteGrip с проектами и проверяемым сертификатом.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/teams" },
  openGraph: { title, description, url: "/teams", images: ["/academy/engineering.webp"] },
};

export default function TeamsPage() {
  const plans = TEAM_ORDER.map((k) => teamPlan(getCourse(k)));
  return (
    <div className={css.root}>
      <Header />
      <main id="main-content">
        <section className={css.cover}>
          <div className={css.intro}>
            <span className={css.eyebrow}>
              <Users size={18} />
              Для тимлидов и HR
            </span>
            <h1>
              Как выбрать курс по ИИ <span>для команды</span>
            </h1>
            <p>
              Начните с задачи, которую сотрудник должен уметь решать. Подберите курс, оцените время и договоритесь, как
              проверить результат.
            </p>
            <div className={css.actions}>
              <a href="#plan" className={css.button}>
                <CalendarClock size={18} />
                Составить план
              </a>
              <a href={TEAM_PROGRAMME} download className={css.secondary}>
                <Download size={18} />
                Буклет PDF · 8 страниц
              </a>
            </div>
          </div>
          <a
            className={css.preview}
            href={TEAM_PROGRAMME}
            target="_blank"
            rel="noopener"
            aria-label="Посмотреть буклет в новой вкладке"
          >
            <Image
              alt=""
              width={600}
              height={848}
              preload
              src="/academy/book-7.webp"
              sizes="(max-width:600px) 40vw, 300px"
            />
            <Image
              alt=""
              width={600}
              height={848}
              preload
              src="/academy/book-1.webp"
              sizes="(max-width:600px) 50vw, 340px"
            />
          </a>
        </section>
        <TeamPlanner plans={plans} />
        <section className={css.verify}>
          <h2>Как подтвердить результат</h2>
          <div className={css.steps}>
            <div>
              <CalendarClock />
              <h3>До обучения</h3>
              <p>
                Выберите пример для демонстрации и зафиксируйте исходный результат. Для пробы откройте первые два модуля
                любого курса без регистрации.
              </p>
            </div>
            <div>
              <FileCheck2 />
              <h3>Во время курса</h3>
              <p>
                Каждый участник подаёт заявку со своей почты. После зачисления он сдаёт практические работы, получает
                разбор и при необходимости дорабатывает решение.
              </p>
            </div>
            <div>
              <Award />
              <h3>После приёмки</h3>
              <p>
                Когда приняты пять работ, участник получает именной PDF. По QR-коду можно проверить выдачу, название
                курса, дату и написание имени. Пример из плана поможет проверить сам навык.
              </p>
            </div>
          </div>
          <Link className="kg-link inline-flex min-h-11 items-center font-semibold text-signal" href="/learn">
            Смотреть все программы →
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
