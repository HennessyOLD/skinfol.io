// app/account/portfolio/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout" // импортируем корневые мета-данные

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Ваше портфолио",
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
    alternates: {
      canonical: "https://skinfol.io/account/portfolio",
    },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Ваше портфолио",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Ваше портфолио",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
  }
}

// ✅ Включаем ISR и кэширование fetch-запросов
export const revalidate = 600 // 10 минут
export const fetchCache = "force-cache"

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
