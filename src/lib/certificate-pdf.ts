import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFString, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { formatCertificateDate } from "./certificates.ts";

const fontPath = join(process.cwd(), "assets/certificates/NotoSans-Regular.ttf");

export async function canPrintCertificateName(name: string): Promise<boolean> {
  const font = fontkit.create(await readFile(fontPath));
  return Array.from(name).every((character) => font.hasGlyphForCodePoint(character.codePointAt(0)!));
}

type CertificateDetails = {
  id: string;
  recipientName: string;
  courseTitle: string;
  issuedAt: Date;
};

export async function renderCertificatePdf(certificate: CertificateDetails, verificationUrl: string) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(await readFile(fontPath), { subset: true });
  const qr = QRCode.create(verificationUrl, { errorCorrectionLevel: "M" }).modules;
  pdf.setTitle("Сертификат о прохождении курса KiteGrip");
  pdf.setAuthor("KiteGrip");
  pdf.setLanguage("ru");

  const width = 842;
  const height = 595;
  const page = pdf.addPage([width, height]);
  const ink = rgb(0.078, 0.09, 0.122);
  const paper = rgb(0.965, 0.957, 0.937);
  const blue = rgb(0.176, 0.357, 0.824);
  const muted = rgb(0.29, 0.32, 0.39);
  const white = rgb(1, 1, 1);

  page.drawRectangle({ x: 0, y: 0, width, height, color: paper });
  page.drawRectangle({ x: 0, y: 0, width: 12, height, color: blue });
  page.drawRectangle({ x: 52, y: 531, width: 6, height: 25, color: rgb(0.886, 0.271, 0.169) });
  page.drawText("KiteGrip", { x: 69, y: 532, size: 22, font, color: ink });
  page.drawText("Сертификат о прохождении курса", { x: 52, y: 452, size: 33, font, color: ink });
  page.drawText(certificate.courseTitle, { x: 54, y: 407, size: 23, font, color: blue });

  const nameSize = Math.min(40, 734 / font.widthOfTextAtSize(certificate.recipientName, 1));
  page.drawText(certificate.recipientName, { x: 52, y: 311, size: nameSize, font, color: ink });
  page.drawText("Завершил(а) курс и выполнил(а) практические работы по всем пяти модулям.", {
    x: 54, y: 267, size: 15, font, color: muted,
  });
  page.drawText("Все работы приняты по результатам проверки.", { x: 54, y: 244, size: 15, font, color: muted });

  page.drawLine({ start: { x: 52, y: 197 }, end: { x: 790, y: 197 }, thickness: 1, color: rgb(0.84, 0.83, 0.8) });
  page.drawText(`Выдан KiteGrip · ${formatCertificateDate(certificate.issuedAt)}`, { x: 54, y: 157, size: 13, font, color: ink });
  page.drawText(`Номер ${certificate.id}`, { x: 54, y: 133, size: 11, font, color: muted });
  page.drawText("Проверить сертификат", { x: 54, y: 84, size: 13, font, color: blue });
  const urlSize = Math.min(10, 585 / font.widthOfTextAtSize(verificationUrl, 1));
  page.drawText(verificationUrl, { x: 54, y: 64, size: urlSize, font, color: blue });
  page.node.addAnnot(pdf.context.register(pdf.context.obj({
    Type: "Annot", Subtype: "Link", Rect: [52, 59, 645, 99], Border: [0, 0, 0],
    A: { S: "URI", URI: PDFString.of(verificationUrl) },
  })));

  const qrSize = 120;
  const cell = qrSize / (qr.size + 8);
  const qrX = 670;
  const qrY = 53;
  page.drawRectangle({ x: qrX, y: qrY, width: qrSize, height: qrSize, color: white });
  for (let row = 0; row < qr.size; row++) {
    for (let col = 0; col < qr.size; col++) {
      if (qr.get(row, col)) {
        page.drawRectangle({ x: qrX + (col + 4) * cell, y: qrY + (qr.size + 3 - row) * cell, width: cell, height: cell, color: ink });
      }
    }
  }

  return pdf.save();
}
