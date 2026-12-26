import { COURSE_LIST, type CourseKey } from "@/content/course-list";
import css from "./School.module.css";

export function CourseBadge({ course }: { course: CourseKey }) {
  const card = COURSE_LIST[course];
  return (
    <span data-academy={card.art} className={css.course}>
      {card.title}
    </span>
  );
}
