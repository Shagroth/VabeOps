import { auth } from "@/auth";
import { isCertificateId } from "@/lib/certificates";
import { renderCertificatePdf } from "@/lib/certificate-pdf";
import { siteUrl } from "@/lib/env";
import { prisma } from "@/lib/prisma";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return new Response(null, { status: 401, headers });

  const { id } = await params;
  if (!isCertificateId(id)) return new Response(null, { status: 404, headers });
  const certificate = await prisma.certificate.findUnique({
    where: { id, userId: session.user.id },
    select: { id: true, recipientName: true, courseTitle: true, issuedAt: true },
  });
  if (!certificate) return new Response(null, { status: 404, headers });

  const pdf = await renderCertificatePdf(certificate, new URL(`/verify/${id}`, siteUrl()).href);
  return new Response(new Uint8Array(pdf), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="kitegrip-certificate-${id}.pdf"`,
    },
  });
}
