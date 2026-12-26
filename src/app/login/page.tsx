import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { auth, signIn } from "@/auth";
import { AccessBox } from "@/components/academy/AccessBox";
import { isCourseKey, COURSE_LIST } from "@/content/course-list";
import { courseLink } from "@/lib/course-navigation";

export const metadata = { title: "Вход в кабинет", robots: { index: false, follow: false } };

type Query = { lesson?: string; review?: string; course?: string; target?: string };
const id = (value: unknown) => (typeof value === "string" && /^[a-zA-Z0-9_-]{1,120}$/.test(value) ? value : undefined);

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const lesson = id(query.lesson);
  const course = id(query.course);
  const key = isCourseKey(course) ? course : undefined;
  const target = query.target === "stream" ? "/stream" : query.target === "modules" ? "/modules" : "/";
  const link = lesson ? "/modules/" + lesson + (query.review === "1" ? "#review" : "") : courseLink(target, course);
  if ((await auth())?.user) redirect(link);
  return (
    <AccessBox
      title="Вход в кабинет"
      course={key}
      lead={
        key
          ? "Укажи почту, с которой записывался на " + COURSE_LIST[key].title + ". Пришлём ссылку для входа."
          : "Укажи почту из заявки. Пришлём одноразовую ссылку для входа."
      }
    >
      <form
        className="flex w-full flex-col gap-4"
        action={async (fd) => {
          "use server";
          await signIn("resend", { email: fd.get("email"), redirectTo: link });
        }}
      >
        <label className="flex flex-col gap-2 text-sm font-medium">
          Почта ученика
          <input
            className="min-h-12 w-full min-w-0 rounded-xl border border-hairline-strong bg-white px-4 text-base"
            type="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-signal px-4 text-[15px] font-semibold text-white hover:bg-sky-deep"
        >
          <Mail size={17} />
          Получить ссылку
        </button>
      </form>
    </AccessBox>
  );
}
