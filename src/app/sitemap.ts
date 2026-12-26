import type { MetadataRoute } from "next";
import { COURSE_KEYS, COURSE_LIST } from "@/content/course-list";
import { MINI_COURSES } from "@/content/courses";
import { EVENTS } from "@/content/events";
import { RECORDINGS } from "@/content/recordings";
import { JOURNAL } from "@/content/journal";
import { getPublishedSignals } from "@/content/signals";
import { EPISODE_1 } from "@/content/comics";
import { AUTHORS, SHOW_AUTHORS } from "@/content/authors";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://kitegrip.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    "",
    "/courses",
    "/learn",
    "/teams",
    "/practice/on-call",
    "/demo-course/task-contract",
    ...COURSE_KEYS.flatMap((key) => {
      const { path } = COURSE_LIST[key];
      return [path, path + "/1", path + "/2"];
    }),
    "/journal",
    "/signals",
    "/comics",
    "/events",
    ...(SHOW_AUTHORS ? ["/authors"] : []),
    "/apply",
  ];

  const dynamic = [
    ...MINI_COURSES.map((c) => `/courses/${c.slug}`),
    ...EVENTS.map((e) => `/events/${e.slug}`),
    ...RECORDINGS.map((r) => `/events/${r.slug}`),
    ...JOURNAL.map((j) => `/journal/${j.slug}`),
    ...getPublishedSignals().map((s) => `/signals/${s.slug}`),
    `/comics/${EPISODE_1.slug}`,
    ...(SHOW_AUTHORS ? AUTHORS.map((a) => `/authors/${a.slug}`) : []),
  ];

  return [...staticPages, ...dynamic].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
