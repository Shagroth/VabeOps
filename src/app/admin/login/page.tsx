import { adminDestination, adminSignIn } from "@/lib/admin-navigation";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { auth, signIn } from "@/auth";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { PasskeyButton } from "@/components/admin/PasskeyButton";
import { Submit } from "@/components/admin/AdminControls";
import css from "@/components/admin/School.module.css";

export const metadata = { title: "Вход в управление", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const target = adminDestination((await searchParams).next);
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect(target);
  if (session?.user?.role === "MENTOR") redirect("/admin/review");
  return (
    <main className={css.auth + " grid place-items-center p-4"}>
      <div className="grid w-full max-w-[1020px] min-w-0 overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-[0_18px_80px_#223d7310] md:grid-cols-2">
        <div className="relative hidden md:block">
          <Image src="/academy/ops.webp" alt="" fill unoptimized loading="eager" className="object-cover" />
        </div>
        <div className="flex min-w-0 flex-col gap-6 p-6 sm:p-10 lg:p-12">
          <Link href="/" className="self-start">
            <KiteGripLogo size="sm" />
          </Link>
          <div>
            <h1>Управление школой</h1>
            <p className={css.help + " mt-3"}>Для входа без письма подтверди ключ на своём устройстве.</p>
          </div>
          <PasskeyButton destination={target} />
          <form
            className={css.stack + " " + css.rule}
            action={async (fd: FormData) => {
              "use server";
              await signIn("resend", { email: fd.get("email"), redirectTo: adminSignIn(target) });
            }}
          >
            <label className={css.field}>
              Войти по почте
              <input name="email" type="email" required autoComplete="email" placeholder="Почта администратора" />
            </label>
            <Submit variant="secondary">
              <Mail size={16} />
              Получить ссылку на почту
            </Submit>
            <p className={css.muted}>
              Входишь впервые? Используй почту, затем добавь ключ в настройках администратора.
            </p>
          </form>
          <Link href="/" className={css.textLink}>
            <ArrowLeft size={15} />
            Вернуться в школу
          </Link>
        </div>
      </div>
    </main>
  );
}
