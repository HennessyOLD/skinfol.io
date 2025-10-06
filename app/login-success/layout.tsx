// app/login-success/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout"

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Авторизация",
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
    alternates: { canonical: "https://skinfol.io/login-success" },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Авторизация",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Авторизация",
      description:
        "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
    },
  }
}

// ✅ ISR: обновление кеша раз в 5 минут
export const revalidate = 300
export const fetchCache = "force-cache"

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
