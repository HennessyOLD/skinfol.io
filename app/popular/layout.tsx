// app/popular/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout" // импортируем корневое

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Популярное",
    description:
      "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    keywords: [
      "CS2",
      "скины",
      "инвестиции",
      "market",
      "skin tracker",
      "skinfolio",
      "кейсы",
      "steam",
    ],
    metadataBase: new URL("https://skinfol.io"),
    alternates: { canonical: "/popular" },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Популярное",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Популярное",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
  }
}

// ✅ Статическая генерация с revalidate каждые 15 минут
export const revalidate = 900 // 15 * 60 секунд

// ✅ Указываем стратегию кеша (если будут fetch-запросы)
export const fetchCache = "force-cache"

export default function PopularLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="mailru-domain" content="LCxuNeEkikQ6n5Ez" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>{children}</body>
    </html>
  )
}
