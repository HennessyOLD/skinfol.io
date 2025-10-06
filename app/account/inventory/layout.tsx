// app/account/inventory/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout" // импортируем корневые мета-данные

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Ваш инвентарь",
    description:
      "Ваш инвентарь в CS2 с подробной статистикой и удобной аналитикой. Управляйте скинами, отслеживайте цены и пополняйте портфель!",
    keywords: [
      "CS2",
      "скины",
      "инвентарь",
      "инвестиции",
      "market",
      "skin tracker",
      "skinfolio",
      "кейсы",
      "steam",
    ],
    metadataBase: new URL("https://skinfol.io"),
    alternates: {
      canonical: "https://skinfol.io/account/inventory",
    },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Ваш инвентарь",
      description:
        "Ваш инвентарь в CS2 с подробной статистикой и удобной аналитикой. Управляйте скинами, отслеживайте цены и пополняйте портфель!",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Ваш инвентарь",
      description:
        "Ваш инвентарь в CS2 с подробной статистикой и удобной аналитикой. Управляйте скинами, отслеживайте цены и пополняйте портфель!",
    },
  }
}

// ✅ Включаем ISR (кэш перегенерируется каждые 10 минут)
export const revalidate = 600
export const fetchCache = "force-cache"

export default function InventoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
