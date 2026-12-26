import { TestNotification } from "@/components/admin/TestNotification";
import { applicationInbox } from "@/lib/application-inbox";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { ArrowRight, KeyRound, Mail, Smartphone } from "lucide-react";
import { requireAdmin } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { isEmailProviderConfigured } from "@/lib/env";
import { maskEmail } from "@/lib/logger";
import { stamp } from "@/lib/school";
import { AdminShell } from "@/components/admin/AdminShell";
import { Submit } from "@/components/admin/AdminControls";
import { PasskeyButton } from "@/components/admin/PasskeyButton";
import { ReviewAccess } from "@/components/admin/ReviewAccess";
import { Note, PageTitle, SectionTitle } from "@/components/admin/SchoolUI";
import css from "@/components/admin/School.module.css";

export default async function SettingsPage() {
  const session = await requireAdmin("/admin/settings");
  const userId = session.user.id;
  const [agent, keys, inbox, missing, last] = await Promise.all([
    prisma.reviewKey.findUnique({ where: { userId }, select: { createdAt: true } }),
    prisma.adminPasskey.findMany({
      where: { userId },
      select: { id: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    applicationInbox(),
    prisma.application.count({ where: { status: "PENDING", notifiedAt: null } }),
    prisma.application.findFirst({
      where: { notifiedAt: { not: null } },
      select: { notifiedAt: true },
      orderBy: { notifiedAt: "desc" },
    }),
  ]);
  const { explicit, recipient } = inbox;
  const mail = isEmailProviderConfigured() && !!recipient;

  return (
    <AdminShell active="settings" email={session.user.email ?? ""}>
      <PageTitle
        title="Настройки"
        lead="Доступ к школе, уведомления о заявках и подключение агента для проверки практики."
      />
      <section id="keys" className={css.panel + " " + css.stack}>
        <SectionTitle
          icon={KeyRound}
          action={<span className={keys.length ? css.positive : css.quiet}>Ключей · {keys.length}</span>}
        >
          Быстрый вход
        </SectionTitle>
        <p className={css.help}>
          Привяжи ключ доступа, чтобы входить в управление через Windows Hello, Touch ID или менеджер паролей.
          Подтверждение по почте останется доступным.
        </p>
        {keys.length > 0 && (
          <ul className={css.stack}>
            {keys.map((k) => (
              <li className={css.flat + " " + css.line} key={k.id}>
                <span className={css.tight}>
                  <Smartphone size={17} />
                  Ключ от {stamp(k.createdAt)} (Тбилиси)
                </span>
                <form
                  action={async () => {
                    "use server";
                    const current = await requireAdmin();
                    await prisma.adminPasskey.deleteMany({ where: { id: k.id, userId: current.user.id } });
                    revalidatePath("/admin/settings");
                  }}
                >
                  <Submit compact variant="danger" ask="Отвязать этот ключ доступа? Вход по почте останется доступным.">
                    Отвязать
                  </Submit>
                </form>
              </li>
            ))}
          </ul>
        )}
        <PasskeyButton register />
      </section>
      <section id="mail" className={css.panel + " " + css.stack}>
        <SectionTitle
          icon={Mail}
          action={
            <span className={mail ? css.positive : css.attention}>
              {mail ? "Почта настроена" : "Требуется настройка"}
            </span>
          }
        >
          Уведомления о заявках
        </SectionTitle>
        <div className={css.grid}>
          <div className={css.flat}>
            <p className={css.muted}>Куда приходят заявки</p>
            <p className="mt-1 font-semibold">{recipient ? maskEmail(recipient) : "Адрес не задан"}</p>
            <p className={css.muted + " mt-1"}>
              {explicit ? "Указано в настройках сервера" : "Почта первого администратора школы"}
            </p>
          </div>
          <div className={css.flat}>
            <p className={css.muted}>Последняя подтверждённая отправка</p>
            <p className="mt-1 font-semibold">
              {last?.notifiedAt ? stamp(last.notifiedAt) + " (Тбилиси)" : "Пока нет отметок"}
            </p>
            <p className={css.muted + " mt-1"}>Доставку во входящие подтвердить здесь нельзя.</p>
          </div>
        </div>
        <p className={css.help}>
          В письме есть название курса и ссылка на заявку. Контакты и цель обучения видны после входа в управление.
        </p>
        {mail && recipient && <TestNotification address={maskEmail(recipient)} />}
        {missing > 0 && (
          <Note warn>
            Ждут решения и не имеют отметки об отправке · {missing}.{" "}
            <Link href="/admin/applications?state=missing">Открыть заявки</Link>
          </Note>
        )}
        {!mail && (
          <Note warn>
            Проверь настройки отправителя и почтового сервиса на сервере. Школа продолжает сохранять заявки.
          </Note>
        )}
        <Link className={css.textLink} href="/admin/applications">
          К заявкам <ArrowRight size={16} />
        </Link>
      </section>
      <ReviewAccess active={!!agent} />
    </AdminShell>
  );
}
