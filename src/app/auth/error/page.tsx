import Link from "next/link";
import { AccessBox } from "@/components/academy/AccessBox";

// Keep the same neutral response for all sign-in failures.
export default function AuthErrorPage() {
  return (
    <AccessBox
      title="Не получилось войти"
      lead="Возможно, ссылка устарела или уже использована. Запроси новую ссылку для входа."
    >
      <Link
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-signal px-5 py-2 font-semibold text-white hover:bg-sky-deep"
        href="/login"
      >
        Запросить ссылку
      </Link>
      <Link className="text-sm font-semibold text-signal hover:underline" href="/admin/login">
        Вход для администратора
      </Link>
    </AccessBox>
  );
}
