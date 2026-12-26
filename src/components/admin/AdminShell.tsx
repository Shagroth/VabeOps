import Link from "next/link";
import { type ReactNode } from "react";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings2,
  SquarePen,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/auth";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { prisma } from "@/lib/prisma";
import css from "./School.module.css";

type Area = "overview" | "applications" | "groups" | "students" | "review" | "analytics" | "settings";
type NavItem = [string, string, LucideIcon, Area?, number?];

export async function AdminShell({
  active,
  email,
  mentor = false,
  children,
  detail,
}: {
  active: Area;
  email: string;
  mentor?: boolean;
  children: ReactNode;
  detail?: string;
}) {
  const [applications, waiting] = await Promise.all([
    mentor ? 0 : prisma.application.count({ where: { status: "PENDING" } }),
    prisma.submission.count({ where: { status: "SUBMITTED" } }),
  ]);
  const review: NavItem = ["/admin/review", "Проверка работ", ClipboardCheck, "review", waiting];
  const links: [string, NavItem[]][] = [
    [
      "Управление",
      mentor
        ? [review]
        : [
            ["/admin", "Обзор школы", LayoutDashboard, "overview"],
            ["/admin/applications", "Заявки", Inbox, "applications", applications],
            ["/admin/groups", "Потоки", Layers, "groups"],
            ["/admin/students", "Ученики", GraduationCap, "students"],
            review,
            ["/admin/analytics", "Аналитика", ChartNoAxesCombined, "analytics"],
            ["/admin/settings", "Настройки", Settings2, "settings"],
          ],
    ],
    [
      "KiteGrip",
      [
        ["/", "Мой кабинет", BookOpen],
        ...(!mentor ? [["/studio", "Студия", SquarePen] as NavItem] : []),
        ["/learn", "Каталог курсов", ArrowUpRight],
      ],
    ],
  ];
  const current = links[0][1].find((item) => item[3] === active);
  const navigation = (
    <>
      <nav className={css.navigation} aria-label="Управление школой">
        {links.map(([heading, items]) => (
          <section key={heading}>
            <p>{heading}</p>
            {items.map(([href, label, Icon, key, count]) => (
              <Link key={href} href={href} aria-current={key === active ? "page" : undefined} prefetch={false}>
                <Icon size={18} strokeWidth={1.8} />
                {label}
                {count ? <span>{count}</span> : null}
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <div className={css.account}>
        <span title={email}>{email}</span>
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button type="submit">
            <LogOut size={16} />
            Выйти
          </button>
        </form>
      </div>
    </>
  );
  return (
    <div className={css.school}>
      <a href="#main-content" className="sr-only focus:not-sr-only">
        Перейти к содержанию
      </a>
      <div className={css.frame}>
        <aside aria-label="Управление школой" className={css.sidebar}>
          <Link href={mentor ? "/admin/review" : "/admin"} className={css.logo}>
            <KiteGripLogo size="sm" />
          </Link>
          {navigation}
        </aside>
        <div className={css.stage}>
          <header className={css.top}>
            <div className={css.crumb}>
              <Link href={mentor ? "/admin/review" : "/admin"}>KiteGrip</Link>
              <ChevronRight size={14} />
              {current && <Link href={current[0]}>{current[1]}</Link>}
              {detail && (
                <>
                  <ChevronRight size={14} />
                  <span>{detail}</span>
                </>
              )}
            </div>
            <Link className="lg:hidden" href={mentor ? "/admin/review" : "/admin"}>
              <KiteGripLogo size="sm" />
            </Link>
            <div className={css.profile}>
              {!mentor && (
                <Link href="/admin/applications" className={css.bell} aria-label={`Новые заявки, ${applications}`}>
                  <Bell size={18} />
                  {applications > 0 && <i />}
                </Link>
              )}
              <span>{mentor ? "Наставник" : "Администратор"}</span>
              <span className={css.avatar}>{email.slice(0, 2).toLocaleUpperCase("ru-RU")}</span>
              <details className={css.mobile}>
                <summary aria-label="Меню">
                  <Menu size={19} />
                </summary>
                <div>{navigation}</div>
              </details>
            </div>
          </header>
          <main id="main-content" className={css.content}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
