import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COURSE_KEYS, COURSE_LIST, courseForPath, courseImage } from "@/content/course-list";
import { getCourse } from "@/content/course-catalog";
import { CourseLanding } from "@/components/course/CourseLanding";

type Props = { params: Promise<{ course: string }> };

export function generateStaticParams() {
  return COURSE_KEYS.map((k) => COURSE_LIST[k].path)
    .filter((path) => path.startsWith("/learn/"))
    .map((path) => ({ course: path.split("/")[2] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const key = courseForPath("/learn/" + (await params).course);
  if (!key) return {};
  const c = COURSE_LIST[key];
  return {
    title: c.title,
    description: c.promise,
    alternates: { canonical: c.path },
    openGraph: { title: c.title, description: c.promise, images: [courseImage(key)], url: c.path },
  };
}

export default async function CoursePage({ params }: Props) {
  const key = courseForPath("/learn/" + (await params).course);
  if (!key) notFound();
  return <CourseLanding course={getCourse(key)} />;
}
