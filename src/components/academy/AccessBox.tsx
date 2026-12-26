import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { courseImage, COURSE_LIST, type CourseKey } from "@/content/course-list";
import type { ReactNode } from "react";

export function AccessBox({
  course = "FIRST_FLIGHT",
  title,
  children,
  lead,
}: {
  course?: CourseKey;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <main
      data-academy={COURSE_LIST[course].art}
      className="grid min-h-dvh place-items-center bg-[var(--surface)] p-4 text-graphite"
    >
      <div className="grid w-full max-w-[960px] min-w-0 overflow-hidden rounded-[26px] border border-hairline bg-white shadow-[0_18px_70px_#16365b0c] md:grid-cols-[1fr_1.15fr]">
        <div className="relative min-h-36 bg-sky-tint">
          <Image src={courseImage(course)} fill unoptimized alt="" loading="eager" className="object-cover" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-6 p-6 sm:p-10 lg:p-12">
          <Link href="/">
            <KiteGripLogo size="sm" />
          </Link>
          <div>
            <h1 className="text-[clamp(28px,4vw,38px)] leading-[1.12] font-bold tracking-[-.04em]">{title}</h1>
            <p className="mt-3 text-[16px] leading-relaxed text-graphite-soft">{lead}</p>
          </div>
          {children}
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-signal hover:underline"
          >
            <ArrowLeft size={16} />
            На главную
          </Link>
        </div>
      </div>
    </main>
  );
}
