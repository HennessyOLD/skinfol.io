// app/[skinId]/page.tsx
import type { Metadata } from "next"
import SkinPage from "@/components/Page/SkinPage"
import { metadata as rootMetadata } from "@/app/layout"
import { slugToHash } from "./hashNameMap"

interface PageProps {
  params: { skinId: string }
}

export const revalidate = 600
export const fetchCache = "force-cache"

function getHashNameFromSlug(slug: string): string {
  return slugToHash[slug.toLowerCase()] || slug
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = params.skinId
  const hashName = getHashNameFromSlug(slug)

  const canonicalUrl = `https://skinfol.io/item/${encodeURIComponent(slug)}`
  const description = `Цены и аналитика скина ${hashName} из CS2. Портфель и статистика.`
  const previewImageUrl = `https://skinfol.io/api/og/skin?name=${encodeURIComponent(hashName)}`

  return {
    ...rootMetadata,
    title: `${hashName} | SKINFOL.IO`,
    description,
    keywords: ["CS2", "скины", hashName, "инвестиции", "steam", "market", "кейсы"],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      ...rootMetadata.openGraph,
      title: `${hashName} | SKINFOL.IO`,
      description,
      url: canonicalUrl,
      images: [previewImageUrl],
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `${hashName} | SKINFOL.IO`,
      description,
      images: [previewImageUrl],
    },
  }
}

export default function SkinItemPage({ params }: PageProps) {
  const slug = params.skinId
  const hashName = getHashNameFromSlug(slug)

  return <SkinPage skinId={hashName} />
}
