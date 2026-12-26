import Link from "next/link";
import { ArrowUpRight, BarChart3, ChevronDown } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { COURSE_KEYS, COURSES } from "@/content/course-catalog";
import { COURSE_LIST } from "@/content/course-list";
import { FUNNEL_EVENTS, FUNNEL_EVENT_LABEL, funnelDay, summarizeFunnel } from "@/lib/funnel";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

function periodStart(period: "all" | "7" | "30") {
  return period === "all" ? null : funnelDay(new Date(Date.now() - (Number(period) - 1) * 86400000));
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const session = await requireAdmin("/admin/analytics");
  const query = await searchParams;
  const period = query.period === "all" || query.period === "7" ? query.period : "30";
  const since = periodStart(period);
  const [events, applications] = await Promise.all([
    prisma.funnelCount.groupBy({
      by: ["course", "moduleNumber", "event"],
      where: since ? { day: { gte: since } } : undefined,
      _sum: { count: true },
    }),
    prisma.application.groupBy({
      by: ["course"],
      where: since ? { createdAt: { gte: since } } : undefined,
      _count: { _all: true },
    }),
  ]);
  const rows = events.map((g) => ({
    course: g.course,
    moduleNumber: g.moduleNumber,
    event: g.event,
    count: g._sum.count ?? 0,
  }));
  const reports = COURSE_KEYS.map((key) => {
    const track = COURSES[key];
    const summary = summarizeFunnel(rows, key, track.publicModules);
    return {
      key,
      track,
      summary,
      opens: summary.reduce((n, item) => n + item.counts.open, 0),
      leads: applications.find((g) => g.course === key)?._count._all ?? 0,
    };
  });
  const highest = Math.max(1, ...reports.map((r) => r.opens));
  const total = reports.reduce((n, r) => n + r.opens, 0);
  return (
    <AdminShell active="analytics" email={session.user.email ?? ""}>
      <PageTitle
        title="Аналитика школы"
        lead="События в открытых уроках и заявки за тот же период. Дни отсчитываются с полуночи по UTC."
      >
        <nav className={css.tabbar} aria-label="Период">
          {[
            ["7", "7 дней"],
            ["30", "30 дней"],
            ["all", "Всё время"],
          ].map(([id, label]) => (
            <Link href={"/admin/analytics?period=" + id} key={id} aria-current={period === id ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </PageTitle>
      <section className={css.panel + " " + css.stack}>
        <SectionTitle icon={BarChart3}>Интерес к программам</SectionTitle>
        <div className={css.tight}>
          <span className={css.badge}>Открытия · {total}</span>
          <span className={css.positive}>Заявки · {reports.reduce((n, r) => n + r.leads, 0)}</span>
        </div>
        <ul className="divide-y divide-slate-100">
          {reports.map(({ key, track, opens, leads }) => (
            <li key={key} data-academy={COURSE_LIST[key].art}>
              <a
                href={"#report-" + key}
                className="grid min-w-0 items-center gap-2 py-4 sm:grid-cols-[180px_minmax(0,1fr)_100px] sm:gap-5"
              >
                <span className="text-[15px] font-semibold hover:text-signal">{track.title}</span>
                <span className={css.tight + " !flex-nowrap"}>
                  <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                    <span
                      style={{ width: (100 * opens) / highest + "%" }}
                      className="block h-full rounded-full bg-signal"
                    />
                  </span>
                  <b className="min-w-8 text-right tabular-nums">
                    <span className="sr-only">Открытия </span>
                    {opens}
                  </b>
                </span>
                <span className={css.muted + " sm:text-right"}>Заявки · {leads}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className={css.help}>
          Открытия отражают события. Один человек может заниматься на нескольких устройствах. Кабинет и предпросмотр
          администратора исключены. Заявку можно подать и без открытия урока.
        </p>
      </section>
      <SectionTitle>Воронка открытых модулей</SectionTitle>
      {reports.map(({ track, key, summary }) => (
        <section key={key} className={css.panel + " " + css.stack} id={"report-" + key}>
          <SectionTitle
            action={
              <Link className={css.textLink} href={track.path}>
                Программа <ArrowUpRight size={15} />
              </Link>
            }
          >
            {track.title}
          </SectionTitle>
          <div className={css.grid}>
            {summary.map((m) => {
              const peak = Math.max(1, ...Object.values(m.counts));
              return (
                <div data-academy={COURSE_LIST[key].art} className={css.flat} key={m.moduleNumber}>
                  <h3 className="mb-4">
                    0{m.moduleNumber} · {track.modules.find((x) => x.number === m.moduleNumber)?.shortTitle}
                  </h3>
                  <ul className="grid gap-3">
                    {FUNNEL_EVENTS.map((e) => (
                      <li key={e}>
                        <div className={css.line + " !flex-nowrap text-sm"}>
                          <span className={css.muted}>{FUNNEL_EVENT_LABEL[e]}</span>
                          <span className="font-semibold tabular-nums">{m.counts[e]}</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-slate-200" aria-hidden="true">
                          <div
                            className="h-full rounded-full bg-signal"
                            style={{ width: (100 * m.counts[e]) / peak + "%" }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm font-semibold text-sky-deep">
                    Артефакты к открытиям · {m.reachedArtifactPct === null ? "—" : m.reachedArtifactPct + "%"}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <details className={css.details}>
        <summary>
          <ChevronDown size={16} />
          Как читать показатели
        </summary>
        <p className={css.help}>
          Браузер запоминает отправленные события модуля. В отчёте нет персональных идентификаторов. Если человек открыл
          урок раньше выбранного периода и дошёл до артефакта позже, отношение может превысить 100%. Прочерк означает,
          что открытий за период не было.
        </p>
      </details>
    </AdminShell>
  );
}
