import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { getCourse } from "@/content/course-catalog";
import { COURSE_LIST, isCourseKey } from "@/content/course-list";
import { getDeck } from "@/content/academy/recall";
import { getWorkshop } from "@/content/academy/workshops";
import { ModuleHero } from "@/components/demo-course/ModuleHero";
import { PrototypeModuleFlow } from "@/components/demo-course/PrototypeModuleFlow";
import { HomeworkAssignmentSection } from "@/components/demo-course/HomeworkAssignment";
import { AdminShell } from "@/components/admin/AdminShell";
import css from "@/components/admin/School.module.css";

export default async function StaffPreview({ params }: { params: Promise<{ course: string; number: string }> }) {
  const { course, number } = await params;
  const session = await requireAdmin("/admin/preview/" + course + "/" + number);
  if (!isCourseKey(course)) notFound();
  const track = getCourse(course);
  const m = track.modules.find((unit) => String(unit.number) === number);
  if (!m) notFound();
  const data = track.getContent(m.number);
  if (!data?.homework) notFound();
  const path = "/admin/preview/" + course + "/";
  const next = m.number < track.modules.length ? path + (m.number + 1) : null;
  return (
    <AdminShell active="overview" email={session.user.email ?? ""} detail="Программа курса">
      <div className={css.line}>
        <div className={css.tight}>
          <Eye size={19} />
          <strong>Просмотр курса</strong> · {track.title}
        </div>
        <nav className={css.tabbar} aria-label="Модули курса">
          {track.modules.map((item) => (
            <Link
              href={path + item.number}
              key={item.number}
              aria-current={m.number === item.number ? "page" : undefined}
              prefetch={false}
              title={item.shortTitle}
            >
              0{item.number}
            </Link>
          ))}
        </nav>
      </div>
      <p className={css.help}>
        Черновик предпросмотра хранится в этом браузере. Прогресс учеников и статистика открытых уроков останутся
        прежними.
      </p>
      <div data-academy={COURSE_LIST[course].art} className="min-w-0 overflow-clip rounded-3xl bg-white text-[17px]">
        <ModuleHero
          {...m}
          mode="workspace"
          courseKey={course}
          overviewHref="/admin#library"
          overviewLabel="← Все программы"
          prevHref={m.number > 1 ? path + (m.number - 1) : null}
          nextHref={next}
        />
        <div id="lesson" className="min-w-0 px-2 sm:px-6">
          <PrototypeModuleFlow
            key={number + course}
            module={{ ...data.prototype, storageKey: "kg:preview:" + course + ":" + number }}
            deck={getDeck(course, m.number)}
            experiment={getWorkshop(course, m.number)}
            workspace={{ overviewHref: "/admin#library", nextHref: next, nextLabel: "К следующему модулю →" }}
          />
        </div>
        <HomeworkAssignmentSection
          assignment={data.homework}
          scoring={track.scoring}
          passScore={track.passScore}
          scoringNote={track.scoringNote}
          tasksTitle={track.tasksTitle}
        />
      </div>
    </AdminShell>
  );
}
