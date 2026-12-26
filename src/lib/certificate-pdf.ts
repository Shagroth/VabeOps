import { readFile } from "node:fs/promises";
import { join } from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFString, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";
import { credentialStyle } from "../content/academy/credentials.ts";
import { formatCertificateDate } from "./certificates.ts";

const fontPath = join(process.cwd(), "assets/certificates/NotoSans-Regular.ttf");
const boldPath = join(process.cwd(), "assets/certificates/NotoSans-Bold.ttf");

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

function hex(color: string) {
  const channel = (start: number) => Number.parseInt(color.slice(start, start + 2), 16) / 255;
  return rgb(channel(1), channel(3), channel(5));
}

// Prefer word boundaries and shrink before breaking any word. The final
// fallback also fits a long single family name without cutting it off.
export function fitRecipient(name: string, measure: (s: string, pt: number) => number, width: number) {
  if (measure(name, 32) <= width) {
    return { size: Math.min(36, width / measure(name, 1)), lines: [name] };
  }
  const parts = name.split(" ");
  for (let size = 29; size >= 14; size--) {
    const lines: string[] = [];
    let line = "";
    for (const word of parts) {
      const candidate = line ? line + " " + word : word;
      if (line && measure(candidate, size) > width) {
        lines.push(line);
        line = word;
      } else line = candidate;
    }
    if (line) lines.push(line);
    if (lines.length <= (size > 20 ? 2 : 3) && lines.every((s) => measure(s, size) <= width)) return { size, lines };
  }
  const chars = Array.from(name);
  const lines: string[] = [];
  const count = Math.ceil(chars.length / 3);
  for (let i = 0; i < chars.length; i += count) lines.push(chars.slice(i, i + count).join(""));
  return { size: Math.min(17, width / Math.max(...lines.map((s) => measure(s, 1)))), lines };
}

export async function renderCertificatePdf(certificate: CertificateDetails, verificationUrl: string) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const regular = await pdf.embedFont(await readFile(fontPath), { subset: true });
  const bold = await pdf.embedFont(await readFile(boldPath), { subset: true });
  const qr = QRCode.create(verificationUrl, { errorCorrectionLevel: "M" }).modules;
  const theme = credentialStyle(certificate.courseTitle);
  pdf.setTitle("Сертификат · " + certificate.courseTitle + " · KiteGrip");
  pdf.setAuthor("KiteGrip");
  pdf.setLanguage("ru");

  const width = 842,
    height = 595,
    left = 48,
    panel = 596,
    right = 719;
  const page = pdf.addPage([width, height]);
  const ink = hex("#152340"),
    accent = hex(theme.color),
    muted = hex("#465A77");
  const tint = hex(theme.tint),
    red = hex("#EB482A"),
    white = rgb(1, 1, 1);
  function text(
    label: string,
    x: number,
    top: number,
    size: number,
    font: PDFFont = regular,
    color = ink,
    limit = width,
    center = false,
  ) {
    const scale = Math.min(size, limit / font.widthOfTextAtSize(label, 1));
    const x0 = center ? x - font.widthOfTextAtSize(label, scale) / 2 : x;
    page.drawText(label, { x: x0, y: height - top, size: scale, font, color });
  }
  function rule(y: number) {
    page.drawLine({
      start: { x: left, y: height - y },
      end: { x: panel - 40, y: height - y },
      thickness: 0.8,
      color: hex("#D6DFEE"),
    });
  }
  function link(x1: number, top: number, x2: number, bottom: number) {
    page.node.addAnnot(
      pdf.context.register(
        pdf.context.obj({
          Type: "Annot",
          Subtype: "Link",
          Rect: [x1, height - bottom, x2, height - top],
          Border: [0, 0, 0],
          A: { S: "URI", URI: PDFString.of(verificationUrl) },
        }),
      ),
    );
  }

  page.drawRectangle({ x: 0, y: 0, width, height, color: white });
  page.drawRectangle({ x: panel, y: 0, width: width - panel, height, color: tint });
  page.drawRectangle({ x: 0, y: height - 6, width: panel, height: 6, color: accent });

  // KiteGrip mark, tail and handle. Draw vectors for print at any scale.
  page.drawSvgPath("M60 0 Q66 64 110 70 Q66 76 60 170 Q54 76 10 70 Q54 64 60 0 Z", {
    x: left - 2,
    y: height - 33,
    scale: 0.164,
    color: accent,
  });
  page.drawSvgPath("M60 170 C42 196 78 214 60 240", {
    x: left - 2,
    y: height - 33,
    scale: 0.164,
    borderColor: red,
    borderWidth: 7,
  });
  page.drawRectangle({ x: left + 3.4, y: height - 75, width: 8.8, height: 3, color: ink });
  text("kitegrip", left + 28, 62, 23, bold);

  const x = right,
    y = height - 153;
  for (const radius of [59, 79, 99, 117]) {
    page.drawCircle({ x, y, size: radius, borderWidth: 0.85, borderColor: accent, borderOpacity: 0.22 });
  }
  for (const [dx, dy, r] of [
    [-93, -34, 3],
    [55, 57, 3],
    [-53, 91, 4],
    [81, -84, 2.5],
  ]) {
    page.drawCircle({ x: x + dx, y: y + dy, size: r, color: accent, opacity: 0.75 });
  }
  const path = (d: string, color = accent, opacity = 1) => page.drawSvgPath(d, { x: 0, y: height, color, opacity });
  page.drawSvgPath("M713 243 C660 293 625 223 668 223 C729 223 718 321 818 308", {
    x: 0,
    y: height,
    borderColor: red,
    borderWidth: 2.2,
  });
  path("M641 118 L737 55 L778 175 L713 243 Z", accent);
  path("M641 118 L737 55 L725 147 Z", white, 0.9);
  path("M737 55 L778 175 L725 147 Z", white, 0.32);
  path("M725 147 L778 175 L713 243 Z", ink, 0.24);
  path("M715 263 L728 267 L719 277 Z M741 257 L728 267 L743 270 Z", red);
  path("M642 62 Q644 75 653 76 Q644 78 642 93 Q641 78 631 76 Q641 75 642 62 Z", accent);
  path("M790 201 Q791 211 798 212 Q791 213 790 224 Q789 213 782 212 Q789 211 790 201 Z", accent);

  text("Сертификат", left, 144, 43, bold);
  text("о прохождении курса", left + 1, 173, 18, regular, muted);
  text(certificate.courseTitle, left, 213, 26, bold, accent, 508);
  rule(238);

  const name = fitRecipient(certificate.recipientName, (s, pt) => regular.widthOfTextAtSize(s, pt), 507);
  const spacing = name.size * 1.25;
  name.lines.forEach((line, i) =>
    text(
      line,
      left,
      292 + name.size * 0.32 + (i - (name.lines.length - 1) / 2) * spacing,
      name.size,
      regular,
      ink,
      508,
    ),
  );
  text("Приняты практические работы по всем пяти модулям.", left, 357, 15, regular, muted, 507);
  if (theme.topics.length) {
    text("Темы курса", left, 403, 12, bold, muted);
    text(theme.topics.join("   ·   "), left, 429, 14, bold, accent, 506);
  }
  rule(459);
  text("Дата выдачи", left, 493, 11, bold, muted);
  text(formatCertificateDate(certificate.issuedAt), left, 516, 14, bold);
  text("Номер сертификата", left + 194, 493, 11, bold, muted);
  text(certificate.id, left + 194, 516, 12, regular, ink, 313);
  text(verificationUrl, left, 561, 11, regular, accent, 508);
  link(left, 544, panel - 40, 571);

  text("Проверка сертификата", right, 355, 13, bold, ink, 210, true);
  const qrSize = 145;
  const cell = qrSize / (qr.size + 8);
  const qrX = right - qrSize / 2,
    qrY = height - 520;
  page.drawRectangle({ x: qrX, y: qrY, width: qrSize, height: qrSize, color: white });
  for (let row = 0; row < qr.size; row++)
    for (let col = 0; col < qr.size; col++) {
      if (qr.get(row, col))
        page.drawRectangle({
          x: qrX + (col + 4) * cell,
          y: qrY + (qr.size + 3 - row) * cell,
          width: cell + 0.025,
          height: cell + 0.025,
          color: ink,
        });
    }
  text("Открыть на сайте", right, 549, 12, bold, accent, 182, true);
  link(qrX - 12, 337, qrX + qrSize + 12, 561);
  return pdf.save();
}
