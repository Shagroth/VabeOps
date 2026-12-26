import type { Metadata } from "next";
import { ApplyForm } from "@/components/ApplyForm";
import { isCourseKey } from "@/content/course-list";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Заявка на курс",
  description: "Заявка на одну из шести практических программ KiteGrip по ИИ для новичков, дизайнеров и инженеров.",
};

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course } = await searchParams;
  const defaultCourse = isCourseKey(course) ? course : "ENGINEERS";
  return (
    <div className="flex flex-1 flex-col bg-paper text-graphite">
      <Header course={defaultCourse} />
      <main id="main-content" className="mx-auto w-full max-w-[640px] flex-1 px-5 py-16 sm:px-8">
        <span className="font-mono text-sm uppercase tracking-[0.1em] text-graphite-muted">
          KiteGrip · Школа работы с ИИ
        </span>
        <h1 className="mt-4 text-[clamp(40px,6vw,60px)] font-extrabold leading-none tracking-[-0.035em]">
          Заявка на обучение
        </h1>
        <p className="mb-10 mt-5 text-[19px] leading-[1.6] text-graphite-soft">
          Выбери курс и расскажи, чему хочешь научиться. После зачисления пришлём ссылку на твой кабинет.
        </p>
        <ApplyForm key={defaultCourse} defaultCourse={defaultCourse} />
      </main>
      <Footer />
    </div>
  );
}
