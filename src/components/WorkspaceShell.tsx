import Link from "next/link";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  ChevronRight,
  CircleUserRound,
  ClipboardCheck,
  Columns3,
  Gauge,
  Layers3,
  Library,
  LogOut,
  Menu,
  MessagesSquare,
  NotebookText,
  Users,
  type LucideIcon,
} from "lucide-react";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { COURSE_LIST, type CourseKey } from "@/content/course-list";
import { courseLink } from "@/lib/course-navigation";
import { signOut } from "@/auth";

type NavKey = "overview" | "program" | "stream" | "admin" | "certificates" | "feedback";
type Entry = [string, string, LucideIcon, NavKey?];
const learn: Entry[] = [
  ["/", "Моя доска", Columns3, "overview"],
  ["/modules", "Мои уроки", BookOpen, "program"],
  ["/?view=feedback", "Разборы работ", MessagesSquare, "feedback"],
  ["/?view=certificates", "Сертификаты", Award, "certificates"],
  ["/stream", "Мой поток", Users, "stream"],
];
const more: Entry[] = [
  ["/learn", "Все курсы", Layers3],
  ["/courses", "Мини-курсы", Library],
  ["/journal", "Журнал", NotebookText],
  ["/events", "Встречи", BookOpenCheck],
];

export function WorkspaceShell({
  active,
  email,
  canAccessStudio,
  canReviewSubmissions = false,
  breadcrumb,
  courseId,
  courseKey,
  children,
}: {
  active: NavKey;
  email: string;
  canAccessStudio: boolean;
  canReviewSubmissions?: boolean;
  breadcrumb?: string;
  courseId?: string;
  courseKey?: CourseKey;
  children: React.ReactNode;
}) {
  const admin = canReviewSubmissions && canAccessStudio;
  const manage: Entry[] = [];
  if (admin) manage.push(["/admin", "Управление", Gauge, "admin"], ["/admin/applications", "Заявки", Layers3]);
  if (canReviewSubmissions) manage.push(["/admin/review", "На проверке", ClipboardCheck]);
  if (canAccessStudio) manage.push(["/studio", "Студия", NotebookText]);
  const sections: [string, Entry[]][] = [
    ["Обучение", learn],
    ["Библиотека", more],
    ["Школа", manage],
  ];
  const nav = (
    <>
      <nav className="flex flex-1 flex-col gap-7" aria-label="Кабинет">
        {sections.map(
          ([label, items]) =>
            items.length > 0 && (
              <section key={label}>
                <p className="mb-2 px-3 text-[11px] font-semibold tracking-[.12em] text-slate-500 uppercase">{label}</p>
                {items.map(([url, title, Icon, key]) => (
                  <Link
                    key={url}
                    href={items === learn ? courseLink(url, courseId) : url}
                    aria-current={active === key ? "page" : undefined}
                    className={`mb-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors ${active === key ? "bg-sky-tint text-signal" : "text-[#49556c] hover:bg-slate-100"}`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {title}
                  </Link>
                ))}
              </section>
            ),
        )}
      </nav>
      <div className="mt-6 border-t border-slate-200 pt-4">
        <div className="flex items-center gap-2">
          <CircleUserRound size={20} className="shrink-0 text-slate-500" />
          <span title={email} className="truncate text-sm">
            {email}
          </span>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button type="submit" className="mt-2 flex items-center gap-2 py-2 text-sm text-slate-600 hover:text-signal">
            <LogOut size={16} /> Выйти
          </button>
        </form>
      </div>
    </>
  );
  return (
    <div
      data-academy={COURSE_LIST[courseKey ?? "ENGINEERS"].art}
      className="w-full flex-1 bg-[var(--surface)] text-[#17233d]"
    >
      <a className="sr-only focus:not-sr-only" href="#main-content">
        Перейти к содержанию
      </a>
      <div className="mx-auto flex min-h-screen max-w-[1680px]">
        <aside aria-label="Разделы кабинета" className="sticky top-0 hidden h-dvh w-[230px] shrink-0 flex-col overflow-y-auto border-r border-[#e3e8f1] bg-white px-4 py-6 lg:flex xl:w-[248px] xl:px-5">
          <Link href={courseLink("/", courseId)} className="mb-10 ml-2">
            <KiteGripLogo size="sm" />
          </Link>
          {nav}
        </aside>
        <main id="main-content" className="min-w-0 flex-1">
          <header className="relative z-30 flex min-h-[68px] items-center justify-between gap-3 border-b border-[#e3e8f1] bg-white px-5 sm:px-8 xl:px-12">
            <Link href={courseLink("/", courseId)} className="lg:hidden">
              <KiteGripLogo size="sm" />
            </Link>
            <div className="hidden min-w-0 items-center gap-3 text-sm text-slate-500 lg:flex">
              <Link href={courseLink("/", courseId)} className="shrink-0 hover:text-signal">
                Личный кабинет
              </Link>
              <ChevronRight size={14} />
              <span className="shrink-0 font-medium text-slate-800">
                {[...learn, ...manage].find((e) => e[3] === active)?.[1] || "Школа"}
              </span>
              {breadcrumb && (
                <>
                  <ChevronRight size={14} />
                  <span className="truncate">{breadcrumb}</span>
                </>
              )}
            </div>
            <div className="hidden items-center gap-3 lg:flex">
              <Link
                aria-label={email.slice(0, 2).toUpperCase() + " · Открыть профиль потока"}
                href={courseLink("/stream", courseId)}
                className="grid size-9 place-items-center rounded-full bg-sky-tint text-sm font-bold text-signal"
              >
                {email.slice(0, 2).toUpperCase()}
              </Link>
            </div>
            <details className="lg:hidden">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg bg-slate-100 p-2 text-sm">
                <Menu size={18} />
                Меню
              </summary>
              <div className="absolute top-full right-2 flex max-h-[80dvh] w-[min(310px,94vw)] flex-col overflow-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
                {nav}
              </div>
            </details>
          </header>
          <div className="mx-auto max-w-[1350px] px-4 py-6 sm:px-8 sm:py-8 xl:px-12">{children}</div>
        </main>
      </div>
    </div>
  );
}
