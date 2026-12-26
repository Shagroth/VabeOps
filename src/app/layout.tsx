import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Onest, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./academy.css";

const onest = Onest({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kitegrip.com"),
  title: {
    default: "KiteGrip — школа работы с ИИ-агентами",
    template: "%s — KiteGrip",
  },
  description:
    "Шесть практических курсов по ИИ для новичков, дизайнеров и инженеров. Тренажёры, проекты с обратной связью и проверяемый сертификат. Два модуля каждого курса открыты.",
  applicationName: "KiteGrip",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "KiteGrip",
    title: "KiteGrip — Let it fly. Keep your grip.",
    description:
      "Начни с первой задачи или собери своего агента. Шесть курсов с интерактивными уроками и практическими проектами.",
    url: "/",
    images: ["/academy/engineering.webp"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${onest.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
