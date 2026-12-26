import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Shift } from "./Shift";
import css from "./Shift.module.css";

const title = "Дежурная смена — тренажёр для инженеров";
const description =
  "Проверь совет ИИ во время учебного инцидента. Две смены с графиками, поиском инструкций и разбором решений. Можно пройти без регистрации.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/practice/on-call" },
  openGraph: {
    title,
    description,
    url: "/practice/on-call",
    images: [
      {
        url: "/practice/on-call.webp",
        width: 1672,
        height: 941,
        alt: "Рабочее место дежурного с графиками и настольной лампой",
      },
    ],
  },
};

export default function Practice() {
  return (
    <div className={css.root}>
      <Header />
      <main id="main-content" className={css.main}>
        <Shift />
        <noscript>
          Чтобы менять условия тренировки, включи JavaScript. <Link href="/learn">Открыть программы школы</Link>
        </noscript>
      </main>
      <Footer />
    </div>
  );
}
