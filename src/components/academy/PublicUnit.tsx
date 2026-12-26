import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { Footer } from "@/components/landing/Footer";
import { HomeworkAssignmentSection } from "@/components/demo-course/HomeworkAssignment";
import { LockedModuleNotice } from "@/components/demo-course/LockedModuleNotice";
import { ModuleHero } from "@/components/demo-course/ModuleHero";
import { PrototypeModuleFlow } from "@/components/demo-course/PrototypeModuleFlow";
import { COURSE_LIST, courseImage, type CourseKey } from "@/content/course-list";
import { getCourse, isPublicCourseModule } from "@/content/course-catalog";
import { getDeck } from "@/content/academy/recall";
import { getWorkshop } from "@/content/academy/workshops";

export function unitMetadata(key: CourseKey, raw: string): Metadata {
  const course = getCourse(key);
  const m = course.modules.find((item) => String(item.number) === raw);
  if (!m) return {};
  const title = m.title + " · " + course.title;
  const canonical = course.path + "/" + raw;
  return {
    title,
    description: m.dek,
    alternates: { canonical },
    ...(isPublicCourseModule(course, m.number)
      ? { openGraph: { title, type: "article", description: m.dek, images: [courseImage(key)], url: canonical } }
      : { robots: { index: false, follow: true } }),
  };
}

export function PublicUnit({ courseKey, number }: { courseKey: CourseKey; number: string }) {
  const course = getCourse(courseKey);
  const m = course.modules.find((item) => String(item.number) === number);
  if (!m) notFound();
  const open = isPublicCourseModule(course, m.number);
  const content = course.getContent(m.number);
  if (!content?.homework) notFound();
  const { homework } = content;
  return (
    <div className="flex min-h-screen flex-col text-[17px] text-graphite">
      <Header course={courseKey} />
      <main data-academy={COURSE_LIST[courseKey].art} id="main-content" className="flex-1 bg-paper text-graphite">
        <ModuleHero
          mode={open ? "public" : "locked"}
          courseKey={courseKey}
          number={m.number}
          eyebrow={m.eyebrow}
          title={m.title}
          dek={m.dek}
          result={m.result}
          guidedMinutes={m.guidedMinutes}
          practiceMinutes={m.practiceMinutes}
          overviewHref={course.path}
          overviewLabel={"← " + course.title}
          prevHref={m.number > 1 ? course.path + "/" + (m.number - 1) : null}
          nextHref={m.number < course.modules.length ? course.path + "/" + (m.number + 1) : null}
        />
        {open ? (
          <>
            <section id="lesson" className="kg-anchor mx-auto max-w-[1280px] px-3 pb-14 sm:px-8">
              <PrototypeModuleFlow
                key={courseKey + m.number}
                module={content.prototype}
                deck={getDeck(courseKey, m.number)}
                experiment={getWorkshop(courseKey, m.number)}
                track={{ course: courseKey, moduleNumber: m.number }}
              />
            </section>
            <HomeworkAssignmentSection
              assignment={homework}
              scoring={course.scoring}
              passScore={course.passScore}
              scoringNote={course.scoringNote}
              tasksTitle={course.tasksTitle}
            />
          </>
        ) : (
          <LockedModuleNotice
            moduleNumber={m.number}
            artifactName={m.artifactName}
            homeworkTitle={homework.title}
            openModuleHref={course.path + "/1"}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
