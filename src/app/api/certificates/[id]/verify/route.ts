import { CERTIFICATE_NAME_LIMIT, isCertificateId, normalizeCertificateName } from "@/lib/certificates";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rawName = new URLSearchParams(await request.text()).get("recipientName");
  const name = rawName && rawName.length <= CERTIFICATE_NAME_LIMIT ? normalizeCertificateName(rawName) : "";
  const certificate = isCertificateId(id) && name
    ? await prisma.certificate.findUnique({ where: { id }, select: { recipientName: true } })
    : null;

  return Response.json({ matched: certificate?.recipientName.toLowerCase() === name.toLowerCase() }, {
    headers: { "Cache-Control": "no-store" },
  });
}
