// app/invertory/page.tsx
"use client"

import dynamic from "next/dynamic"

const InvertoryPage = dynamic(() => import("@/components/Page/_InvertoryPage"), { ssr: false })

export default function Page() {
  return <InvertoryPage />
}