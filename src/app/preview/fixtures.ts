import type { OverviewData } from "@/components/workspace/dashboard";
import { MINI_COURSES } from "@/content/courses";
import { getFeaturedJournal } from "@/content/journal";
import { COURSES, COURSE_KEYS } from "@/content/course-catalog";
import { PROGRAM_MODULES } from "@/content/demo-course-program";

const featured = getFeaturedJournal();
const STATUS: (string | null)[] = ["ACCEPTED", "NEEDS_REVISION", "SUBMITTED", null, null];

const base = {
  miniCourses: MINI_COURSES,
  journal: { href: `/journal/${featured.slug}`, title: featured.title, dek: featured.dek },
  isAdmin: false,
};

const weeks = PROGRAM_MODULES.map((m, i) => ({
  id: `preview-week-${m.number}`,
  weekNumber: m.number,
  title: m.shortTitle,
  isOpen: true,
  status: STATUS[i],
  task: m.result,
  steps: 7,
}));

export const ENROLLED_OVERVIEW: OverviewData = {
  ...base,
  courses: [
    { id: "preview-cohort", key: "ENGINEERS", courseTitle: COURSES.ENGINEERS.title, cohortName: "Demo Pilot", weeks },
    ...COURSE_KEYS.slice(1).map((key) => ({
      id: "preview-" + key,
      key,
      courseTitle: COURSES[key].title,
      cohortName: "Группа 01",
      weeks: COURSES[key].modules.map((m, i) => ({
        id: `preview-${key}-${m.number}`,
        weekNumber: m.number,
        title: m.shortTitle,
        task: m.result,
        isOpen: true,
        status: STATUS[i],
      })),
    })),
  ],
  nextStep: { kind: "revision", week: weeks[1] },
  needsName: true,
  nextSession: null,
};

export const NO_COHORT_OVERVIEW: OverviewData = {
  ...base,
  courses: [],
  nextStep: null,
  needsName: false,
  nextSession: null,
};
