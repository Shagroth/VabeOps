import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/landing/Faq";
import { TeamBanner } from "@/components/academy/TeamBanner";
import { CourseGuide, CourseShelf } from "@/components/academy/CourseShelf";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Курсы по работе с ИИ",
  description:
    "Шесть практических программ от первого запроса до RAG, дизайна и промышленных агентов. Два модуля каждого курса открыты без регистрации.",
  alternates: { canonical: "/learn" },
};

export default function Catalog() {
  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Header />
      <main id="main-content">
        <CourseShelf main />
        <CourseGuide />
        <TeamBanner />
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 pb-16 pt-5">
          <h2 className="text-2xl font-bold tracking-tight">Есть только полчаса?</h2>
          <Link href="/courses" className="kg-link font-semibold text-signal">
            Открыть бесплатные мини-курсы →
          </Link>
        </div>
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
