// app/admin/layout.tsx
import type { Metadata } from "next"
import { metadata as rootMetadata } from "@/app/layout" // импортируем корневые мета-данные

export function generateMetadata(): Metadata {
  return {
    ...rootMetadata,
    title: "SKINFOLI.IO — Админ панель",
    description: "Управление системой SKINFOLI.IO и данными пользователей.",
    keywords: ["админка", "SKINFOLI", "управление", "CS2", "скины", "admin"],
    metadataBase: new URL("https://skinfol.io"),
    alternates: {
      canonical: "https://skinfol.io/account/admin",
    },
    openGraph: {
      ...rootMetadata.openGraph,
      title: "SKINFOLI.IO — Админ панель",
      description: "Управление системой SKINFOLI.IO и данными пользователей.",
    },
    twitter: {
      ...rootMetadata.twitter,
      title: "SKINFOLI.IO — Админ панель",
      description: "Управление системой SKINFOLI.IO и данными пользователей.",
    },
  }
}

// ♻️ Добавим кэширование layout на 10 минут (600 сек)
export const revalidate = 600

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-[#0f172a] text-white min-h-screen">
        {children}
      </body>
    </html>
  )
}
