"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { courseLink, type MyCourse } from "@/lib/course-navigation";

export function CourseSwitcher({
  courses,
  current,
  feedback = false,
}: {
  courses: MyCourse[];
  current: string;
  feedback?: boolean;
}) {
  const path = usePathname();
  const router = useRouter();
  const [pending, transition] = useTransition();
  const [id, choose] = useOptimistic(current);
  return (
    <div className="relative flex w-full min-w-0 items-center gap-2 sm:w-auto sm:max-w-full">
      <select
        aria-label="Выбор курса"
        value={id}
        disabled={pending}
        onChange={(event) => {
          const selected = event.target.value;
          transition(() => {
            choose(selected);
            router.push(courseLink(path + (feedback ? "?view=feedback" : ""), selected));
          });
        }}
        className="min-h-11 w-full min-w-0 appearance-none truncate rounded-xl border border-[var(--frame)] bg-white pr-10 pl-4 text-sm font-medium focus-visible:outline-signal sm:max-w-[410px]"
      >
        {courses.map((c) => (
          <option value={c.id} key={c.id}>
            {c.courseTitle} · {c.cohortName}
          </option>
        ))}
      </select>
      {pending ? (
        <LoaderCircle className="pointer-events-none absolute right-3 motion-safe:animate-spin" size={17} />
      ) : (
        <ChevronDown className="pointer-events-none absolute right-3" size={17} />
      )}
    </div>
  );
}
