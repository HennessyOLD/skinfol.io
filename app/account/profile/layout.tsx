// app/account/profile/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout" // импортируем корневые мета-данные

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Ваш профиль",
    description:
      "Ваш профиль и портфолио инвестиций в CS2 с подробной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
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
      canonical: "https://skinfol.io/account/profile",
    },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Ваш профиль",
      description:
        "Ваш профиль и портфолио инвестиций в CS2 с подробной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Ваш профиль",
      description:
        "Ваш профиль и портфолио инвестиций в CS2 с подробной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
  }
}

// ✅ Кэшировать layout и fetch внутри него на 10 минут
export const revalidate = 600
export const fetchCache = "force-cache"

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
