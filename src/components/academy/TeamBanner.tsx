import Link from "next/link";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { TEAM_PROGRAMME } from "@/content/academy/team";

export function TeamBanner() {
  return (
    <section className="mx-auto mb-12 max-w-[1280px] px-4 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] bg-[#152340] p-6 text-white sm:px-10 sm:py-8">
        <div>
          <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight">
            <UsersRound size={24} />
            Для команд и HR
          </h2>
          <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-[#d7e2ff]">
            Рассчитайте нагрузку для сотрудника и посмотрите, как проверить навык на рабочем примере.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold">
          <Link
            href="/teams"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-4 text-[#152340] hover:bg-blue-100"
          >
            Составить план <ArrowUpRight size={17} />
          </Link>
          <Link href="/practice/on-call" prefetch={false} className="kg-link inline-flex min-h-11 items-center">
            Пройти «Дежурную смену»
          </Link>
          <a className="kg-link inline-flex min-h-11 items-center" href={TEAM_PROGRAMME} download>
            Скачать буклет PDF
          </a>
        </div>
      </div>
    </section>
  );
}
