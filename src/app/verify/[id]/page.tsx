import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CircleHelp } from "lucide-react";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
import { credentialStyle } from "@/content/academy/credentials";
import { COURSE_LIST } from "@/content/course-list";
import { formatCertificateDate, isCertificateId } from "@/lib/certificates";
import { prisma } from "@/lib/prisma";
import { NameCheckForm } from "./NameCheckForm";

export const metadata = {
  title: "Проверка сертификата",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default async function VerifyCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const certificate = isCertificateId(id)
    ? await prisma.certificate.findUnique({
        where: { id },
        select: { courseTitle: true, issuedAt: true },
      })
    : null;
  const style = credentialStyle(certificate?.courseTitle ?? "");
  const card = style.key ? COURSE_LIST[style.key] : null;
  return (
    <main
      data-academy={card?.art ?? "engineering"}
      className="min-h-screen bg-[var(--surface)] px-4 py-8 text-graphite sm:py-14"
    >
      <div className="mx-auto max-w-[665px]">
        <Link className="inline-flex items-center rounded-xl" href="/" aria-label="KiteGrip на главную">
          <KiteGripLogo size="sm" />
        </Link>
        <article className="mt-7 overflow-hidden rounded-[26px] border border-[var(--frame)] bg-white shadow-[0_15px_55px_rgba(42,54,96,.04)]">
          <header className="bg-sky-tint px-5 py-6 sm:px-9 sm:py-8">
            <h1 className="mb-4 text-[14px] font-semibold text-[var(--shade)]">Проверка сертификата</h1>
            <div className="flex items-center gap-3">
              {certificate ? (
                <BadgeCheck size={36} className="shrink-0 text-signal" />
              ) : (
                <CircleHelp size={30} className="shrink-0 text-signal" />
              )}
              <h2 className="text-[clamp(23px,5vw,31px)] font-bold leading-tight tracking-[-.04em]">
                {certificate ? "Сертификат выдан KiteGrip" : "Сертификат не найден"}
              </h2>
            </div>
          </header>
          <div className="space-y-6 px-5 py-6 sm:px-9 sm:py-8">
            {certificate ? (
              <>
                <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-5">
                  <div>
                    <dt className="text-sm text-graphite-muted">Курс</dt>
                    <dd className="mt-1 font-bold">{certificate.courseTitle}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-graphite-muted">Дата выдачи</dt>
                    <dd className="mt-1 font-semibold">{formatCertificateDate(certificate.issuedAt)}</dd>
                  </div>
                  <div className="col-span-full">
                    <dt className="text-sm text-graphite-muted">Номер</dt>
                    <dd className="mt-1 font-mono text-sm [overflow-wrap:anywhere]">{id}</dd>
                  </div>
                </dl>
                <p className="text-[15px] leading-relaxed text-graphite-soft">
                  Сертификат подтверждает приёмку практических работ по всем пяти модулям. Введите имя и фамилию из PDF,
                  чтобы сверить их написание. Личность по документам школа не проверяет.
                </p>
                <NameCheckForm id={id} />
                {card && (
                  <Link
                    className="kg-link inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-signal"
                    href={card.path}
                  >
                    Программа курса <ArrowUpRight size={16} />
                  </Link>
                )}
              </>
            ) : (
              <>
                <p>Проверьте ссылку в PDF или отсканируйте QR-код ещё раз.</p>
                <Link href="/learn" className="font-semibold text-signal">
                  Курсы KiteGrip →
                </Link>
              </>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
