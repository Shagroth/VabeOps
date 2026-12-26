import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { PasskeyButton } from "@/components/admin/PasskeyButton";

export const metadata = { title: "Вход в управление", robots: { index: false, follow: false } };
export default async function Login() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f5f7fb] p-4">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-8">
        <Link href="/">
          <KiteGripLogo size="sm" />
        </Link>
        <h1 className="text-3xl font-bold">Управление школой</h1>
        <PasskeyButton />
        <form
          className="flex flex-col gap-3 border-t border-slate-200 pt-5"
          action={async (fd: FormData) => {
            "use server";
            await signIn("resend", { email: fd.get("email"), redirectTo: "/admin" });
          }}
        >
          <p className="text-sm text-slate-600">
            Для первого входа используй почту. В управлении можно привязать ключ устройства.
          </p>
          <input
            className="rounded-lg border border-slate-300 p-3"
            name="email"
            type="email"
            required
            aria-label="Почта"
            autoComplete="email"
            placeholder="Email"
          />
          <button className="rounded-lg border border-slate-300 p-3 text-sm font-semibold">
            Получить ссылку на почту
          </button>
          <Link href="/" className="text-sm text-signal">
            Вернуться в школу
          </Link>
        </form>
      </div>
    </main>
  );
}
