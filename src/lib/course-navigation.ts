import { COURSE_LIST, isCourseKey, type CourseKey } from "../content/course-list.ts";

export type MyCourse = { id: string; courseTitle: string; cohortName: string };
type WithCohort = { cohort: { id: string; course: CourseKey; name: string } };

// Only choose from authenticated memberships. A public link can point to
// a course key, while a workspace link always identifies the exact cohort.
export function selectEnrollment<T extends WithCohort>(
  mine: readonly T[],
  requested: unknown,
  preferredId?: string,
): T | undefined {
  return (
    mine.find((e) => e.cohort.id === requested) ??
    mine.find((e) => e.cohort.course === requested) ??
    mine.find((e) => e.cohort.id === preferredId) ??
    mine[0]
  );
}

// A public course link must not silently drop a learner into another group.
export function requestedWithoutAccess(mine: readonly WithCohort[], requested: unknown): CourseKey | undefined {
  if (!isCourseKey(requested)) return;
  return mine.some(({ cohort }) => cohort.course === requested || cohort.id === requested) ? undefined : requested;
}

export function courseChoice({ cohort }: WithCohort): MyCourse {
  return { id: cohort.id, courseTitle: COURSE_LIST[cohort.course].title, cohortName: cohort.name };
}

export function courseLink(path: string, cohortId?: string) {
  if (!cohortId) return path;
  const [url, hash] = path.split("#", 2);
  const [base, query] = url.split("?", 2);
  const params = new URLSearchParams(query);
  params.set("course", cohortId);
  return base + "?" + params.toString() + (hash ? "#" + hash : "");
}
