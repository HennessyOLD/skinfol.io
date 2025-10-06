// app/other/faq/page.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout"

export const metadata: Metadata = {
  ...rootMetadata,
  title: "SKINFOLI.IO — FAQ",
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
  alternates: { canonical: "https://skinfol.io/other/faq" },
  openGraph: {
    ...rootMetadata.openGraph,
    title: "SKINFOLI.IO — FAQ",
    description:
      "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
  },
  twitter: {
    ...rootMetadata.twitter,
    title: "SKINFOLI.IO — FAQ",
    description:
      "Ваше портфолио инвестиций в CS2 с подробной и удобной статистикой. Анализируйте рынок скинов с нами и пополняйте портфель!",
  },
}

// ✅ Кэширование (ISR): 1 час
export const revalidate = 3600
export const fetchCache = "force-cache"

export default function FAQPage({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
