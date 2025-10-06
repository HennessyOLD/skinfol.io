import type { Metadata } from "next"

export const rootMetadata: Metadata = {
  metadataBase: new URL("https://skinfol.io"),
  title: "SKINFOLI.IO — Ваше портфолио инвестиций в CS2",
  description: "Отслеживайте рост цен на скины, тренды и статистику с Skinfol.io",
  authors: [{ name: "SKINFOLI.IO" }],
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.webp",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "SKINFOLI.IO — Ваше портфолио инвестиций в CS2",
    description: "Отслеживайте рост цен на скины, тренды и статистику с Skinfol.io",
    images: ["/favicon.ico"],
    url: "https://skinfol.io",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SKINFOLI.IO — Ваше портфолио инвестиций в CS2",
    description: "Анализируйте рынок скинов с нами и пополняй портфель!",
    images: ["/favicon.ico"],
  },
  other: {
    "yandex-verification": "932654bb809ba856",
  },
}
