"use client"

import dynamic from "next/dynamic"

const PortfolioPage = dynamic(() => import("@/components/Page/_PortfolioPage"), { ssr: false })

export default function Page() {
  return <PortfolioPage />
}