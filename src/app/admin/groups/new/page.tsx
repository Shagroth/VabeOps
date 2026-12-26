import Link from "next/link";
import { BookOpen, ChevronLeft } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { COURSE_KEYS, COURSE_LIST, isCourseKey } from "@/content/course-list";
import { schoolDay } from "@/lib/school";
import { AdminShell } from "@/components/admin/AdminShell";
import { Submit } from "@/components/admin/AdminControls";
import { Note, PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import { createCohort } from "../../actions";
import css from "@/components/admin/School.module.css";

export default async function CreateGroupPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; application?: string; problem?: string }>;
}) {
  const session = await requireAdmin("/admin/groups/new");
  const { course, application, problem } = await searchParams;
  const selected = isCourseKey(course) ? course : "ENGINEERS";
  const fromInbox = !!application && isCourseKey(course);
  const back = fromInbox ? "/admin/applications#application-" + application : "/admin/groups";
  return (
    <AdminShell active="groups" email={session.user.email ?? ""} detail="Новый поток">
      <Link href={back} className={css.textLink}>
        <ChevronLeft size={16} />
        {fromInbox ? "К заявке" : "Все потоки"}
      </Link>
      <PageTitle
        title="Новый поток"
        lead="При создании потока школа добавит все пять модулей выбранного курса. Пригласить учеников можно сразу после сохранения."
      />
      {problem && <Note warn>Проверь название, дату старта и выбранный курс.</Note>}
      <form className={css.panel + " " + css.stack + " max-w-[850px]"} action={createCohort}>
        {fromInbox && <input type="hidden" name="application" value={application} />}
        <label className={css.field}>
          Курс
          <select name="course" defaultValue={selected} disabled={fromInbox}>
            {COURSE_KEYS.map((key) => (
              <option key={key} value={key}>
                {COURSE_LIST[key].title}
              </option>
            ))}
          </select>
        </label>
        {fromInbox && <input type="hidden" name="course" value={selected} />}
        <div className={css.grid}>
          <label className={css.field}>
            Название потока
            <input required name="name" pattern=".*\S.*" maxLength={100} placeholder="Например, Команда разработки" />
          </label>
          <label className={css.field}>
            Дата старта
            <input type="date" name="startDate" defaultValue={schoolDay(new Date())} required />
          </label>
        </div>
        <div className={css.rule + " " + css.stack}>
          <SectionTitle icon={BookOpen}>Доступ к программе</SectionTitle>
          <label className={css.flat + " flex cursor-pointer items-start gap-3"}>
            <input type="radio" name="pace" value="self" defaultChecked className="mt-1" />
            <span>
              <b>Все модули сразу</b>
              <span className={css.help + " block"}>После зачисления ученик самостоятельно выбирает темп.</span>
            </span>
          </label>
          <label className={css.flat + " flex cursor-pointer items-start gap-3"}>
            <input type="radio" name="pace" value="guided" className="mt-1" />
            <span>
              <b>Начать с первого модуля</b>
              <span className={css.help + " block"}>Остальные откроешь вручную на странице потока.</span>
            </span>
          </label>
          <p className={css.muted}>Дата старта служит ориентиром. Доступ появляется с момента зачисления.</p>
        </div>
        <div className={css.tight}>
          <Submit>{fromInbox ? "Создать и вернуться к заявке" : "Создать поток"}</Submit>
          <Link href={back} className={css.secondary}>
            Отмена
          </Link>
        </div>
      </form>
    </AdminShell>
  );
}
