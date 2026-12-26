import Link from "next/link";
import { KiteGripLogo } from "@/components/brand/KiteGripLogo";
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
    ? await prisma.certificate.findUnique({ where: { id }, select: { courseTitle: true, issuedAt: true } })
    : null;

  return (
    <main className="min-h-screen bg-paper px-4 py-12 text-graphite sm:py-20">
      <div className="mx-auto max-w-xl space-y-6">
        <Link href="/" aria-label="KiteGrip — на главную"><KiteGripLogo size="sm" /></Link>
        <section className="space-y-5 rounded-3xl border border-hairline bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Проверка сертификата</h1>
          {certificate ? (
            <>
              <p className="font-semibold text-signal">Сертификат выдан KiteGrip</p>
              <dl className="space-y-3 text-sm">
                <div><dt className="text-graphite-muted">Курс</dt><dd>{certificate.courseTitle}</dd></div>
                <div><dt className="text-graphite-muted">Дата выдачи</dt><dd>{formatCertificateDate(certificate.issuedAt)}</dd></div>
                <div><dt className="text-graphite-muted">Номер</dt><dd className="break-all font-mono">{id}</dd></div>
              </dl>
              <p className="text-sm text-graphite-muted">Сертификат подтверждает приёмку работ по пяти модулям. Проверка имени сверяет написание с сертификатом. Школа не проверяет личность по документам.</p>
              <NameCheckForm id={id} />
            </>
          ) : (
            <p>Сертификат не найден. Проверь ссылку по QR-коду из PDF.</p>
          )}
        </section>
      </div>
    </main>
  );
}
