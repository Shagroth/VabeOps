import type { Metadata } from "next";
import { CourseLanding } from "@/components/course/CourseLanding";
import { COURSES } from "@/content/course-catalog";

export const metadata: Metadata = {
  title: "KiteGrip for Engineers — курс по работе с ИИ-агентами",
  description:
    "Пять модулей для platform, DevOps, SRE и fullstack-инженеров: выбор автономности, контекст, MCP, guardrails и мультиагентные системы. Модули 1–2 открыты без регистрации.",
  alternates: { canonical: "/demo-course" },
  openGraph: {
    title: "KiteGrip for Engineers — курс по работе с ИИ-агентами",
    description: "Агенты в проде под твоим контролем. Первые два модуля открыты без регистрации.",
    type: "website",
  },
};

export default function EngineersCoursePage() {
  return <CourseLanding course={COURSES.ENGINEERS} />;
}
