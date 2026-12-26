import type { Metadata } from "next";
import { CourseLanding } from "@/components/course/CourseLanding";
import { COURSES } from "@/content/course-catalog";

export const metadata: Metadata = {
  title: "First Flight — курс по ИИ для новичков",
  description:
    "Пять модулей без кода: как устроены модели, как ставить задачу, проверять ответ, выбирать инструменты и провести первую свою задачу под контролем. Модули 1–2 открыты без регистрации.",
  alternates: { canonical: "/first-flight" },
};

export default function FirstFlightPage() {
  return <CourseLanding course={COURSES.FIRST_FLIGHT} />;
}
