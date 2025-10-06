"use client"

import dynamic from "next/dynamic"

const FAQPage = dynamic(() => import("@/components/Page/FAQPage"), { ssr: false })


export default function Page() {
  return <FAQPage />
}
