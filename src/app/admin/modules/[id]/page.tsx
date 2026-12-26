import { moduleReviewPath } from "@/lib/admin-navigation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardCheck, Eye, MessageSquare, Pencil } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { getCourse } from "@/content/course-catalog";
import { setFeedbackQuestions } from "../../actions";
import { AdminShell } from "@/components/admin/AdminShell";
import { WorkCard, reviewIncludes } from "@/components/admin/WorkCard";
import { ModuleEditor } from "@/components/admin/ModuleEditor";
import { Submit } from "@/components/admin/AdminControls";
import { Note, PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

export default async function EditModulePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; questions?: string; submission?: string }>;
}) {
  const { id } = await params;
  const { saved, questions, submission } = await searchParams;
  const session = await requireAdmin(moduleReviewPath(id, submission));
  const mod = await prisma.module.findUnique({
    where: { id },
    include: {
      cohort: { select: { course: true, name: true } },
      submissions: { include: reviewIncludes, orderBy: { createdAt: "desc" } },
      feedbackForms: { include: { responses: { include: { user: { select: { email: true } } } } } },
    },
  });
  if (!mod) notFound();
  const track = getCourse(mod.cohort.course);
  const { cohort, submissions, feedbackForms, ...initial } = mod;
  return (
    <AdminShell active="groups" email={session.user.email ?? ""} detail={mod.title}>
      <div className={css.line}>
        <Link className={css.textLink} href={"/admin/groups?cohort=" + mod.cohortId}>
          <ArrowLeft size={16} />
          {cohort.name}
        </Link>
        {mod.courseModuleNumber && (
          <Link
            className={css.secondary}
            prefetch={false}
            href={"/admin/preview/" + cohort.course + "/" + mod.courseModuleNumber}
          >
            <Eye size={16} />
            Урок из программы
          </Link>
        )}
      </div>
      <PageTitle
        title={mod.title}
        lead={track.title + " · Модуль " + mod.weekNumber + " · " + (mod.isOpen ? "Открыт" : "Закрыт")}
      />
      <nav className={css.tabbar} aria-label="Разделы модуля">
        <a href="#editor">
          <Pencil size={16} />
          Редактор
        </a>
        <a href="#works">
          <ClipboardCheck size={16} />
          Работы · {submissions.length}
        </a>
        <a href="#survey">
          <MessageSquare size={16} />
          Обратная связь
        </a>
      </nav>
      {saved === "1" && <Note>Модуль сохранён.</Note>}
      <section className={css.panel + " " + css.stack} id="editor">
        <SectionTitle>Редактор модуля</SectionTitle>
        <ModuleEditor key={id + String(saved)} modules={track.modules} initial={initial} />
      </section>
      <section id="works" className={css.stack}>
        <SectionTitle icon={ClipboardCheck}>Работы · {submissions.length}</SectionTitle>
        {submissions.length === 0 && (
          <p className={css.help}>Здесь появятся отправленные решения участников этого модуля.</p>
        )}
        {submissions.map((s) => (
          <WorkCard key={s.id} work={s} />
        ))}
      </section>
      <section id="survey" className={css.panel + " " + css.stack}>
        <SectionTitle icon={MessageSquare}>Обратная связь об уроке</SectionTitle>
        <p className={css.help}>Один вопрос на строку. В кабинете каждый участник видит вопросы для своего уровня.</p>
        {questions && <Note>Вопросы сохранены.</Note>}
        <div className={css.grid}>
          {(["NOVICE", "STRONG"] as const).map((level) => {
            const survey = feedbackForms.find((f) => f.level === level);
            return (
              <div key={level} className={css.stack}>
                <form
                  className={css.stack}
                  action={async (fd) => {
                    "use server";
                    await setFeedbackQuestions(id, level, String(fd.get("questions") ?? ""));
                  }}
                >
                  <label className={css.field}>
                    {level === "NOVICE" ? "Новички" : "Уверенные участники"}
                    <textarea
                      name="questions"
                      rows={4}
                      defaultValue={(survey?.questions as string[] | undefined)?.join("\n") ?? ""}
                    />
                  </label>
                  <Submit variant="secondary">Сохранить вопросы</Submit>
                </form>
                {survey?.responses.map((r) => (
                  <article className={css.flat + " " + css.stack} key={r.id}>
                    <b className="text-sm">{r.user.email}</b>
                    {Object.entries(r.answers as Record<string, string>).map(([q, answer]) => (
                      <p key={q} className="whitespace-pre-wrap text-sm">
                        <span className={css.muted + " mb-1 block"}>{q}</span>
                        {answer}
                      </p>
                    ))}
                  </article>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </AdminShell>
  );
}
