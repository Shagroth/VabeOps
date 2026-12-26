import { notFound } from "next/navigation";
import { PublicUnit, unitMetadata } from "@/components/academy/PublicUnit";
import { COURSE_KEYS, courseForPath } from "@/content/course-list";
import { getCourse } from "@/content/course-catalog";

type Props = { params: Promise<{ course: string; module: string }> };

export function generateStaticParams() {
  return COURSE_KEYS.flatMap((key) => {
    const c = getCourse(key);
    if (!c.path.startsWith("/learn/")) return [];
    return c.modules.map((m) => ({ course: c.path.slice(7), module: String(m.number) }));
  });
}
export async function generateMetadata({ params }: Props) {
  const { course, module: raw } = await params;
  const key = courseForPath("/learn/" + course);
  return key ? unitMetadata(key, raw) : {};
}
export default async function UnitPage({ params }: Props) {
  const { course, module: raw } = await params;
  const key = courseForPath("/learn/" + course);
  if (!key) notFound();
  return <PublicUnit courseKey={key} number={raw} />;
}
