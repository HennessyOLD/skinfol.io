// app/layout.tsx
import type { Metadata } from "next"
import ClientLayout from "./ClientLayout"
import type { ReactNode } from "react"

import { rootMetadata } from "@/app/rootMetadata"
export const metadata = rootMetadata

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        {/* ⚡️ Preconnect external domains */}
        <link rel="preconnect" href="https://mc.yandex.ru" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://yandex.ru" crossOrigin="anonymous" />

        <meta name="mailru-domain" content="LCxuNeEkikQ6n5Ez" />

      </head>
      <body className="bg-black text-white">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
