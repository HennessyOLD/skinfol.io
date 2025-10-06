"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { translations } from "@/translations/popular"
import type { SteamAPIItem } from "@/types"

interface Props {
  items: SteamAPIItem[]
  selectedPlatform: "STEAM MARKET" | "MARKET CS:GO"
  currency: string
  currencySymbol: string
  t: (key: string) => string
  exchangeRate: number
  getConverted: (price: number) => string
}

function slugify(str?: string | null) {
  if (!str || typeof str !== "string") return "unknown-item"
  return str
    .toLowerCase()
    .replace(/[|()★™®]/g, "")  
    .replace(/[^a-z0-9а-яё\s-]/gi, "") 
    .replace(/\s+/g, "-")      
    .replace(/-+/g, "-")       
    .replace(/^-+|-+$/g, "")   
}

export default function PopularMobile({
  items,
  selectedPlatform,
  currency,
  currencySymbol,
  exchangeRate,
  getConverted,
  t,
}: Props) {

  return (
    <div className="block sm:hidden space-y-4">
      {items.map((item) => {
        const currentPrice = item.latest ?? item.price ?? 0
        const itemLink = `/item/${slugify(item.market_hash_name)}`
        return (
          <div key={item.name_id} className="bg-[#8707ff]/10 p-3 rounded-md border border-[#8707ff]/20 text-white">
            <div className="font-semibold text-sm mb-2">
              <Link href={itemLink} className="hover:underline">{item.market_hash_name}</Link>
            </div>
            <div className="text-xs space-y-1">
              <div>{t("price")}: {getConverted(currentPrice)} {currencySymbol}</div>
              <div>{t("avgPrice")}: {getConverted(item.avg_price ?? 0)} {currencySymbol}</div>
              <div>{t("minPrice")} / {t("maxPrice")}: {getConverted(item.min_price ?? 0)} / {getConverted(item.max_price ?? 0)} {currencySymbol}</div>
              <div className="pt-1">
                <details className="text-white/70">
                  <summary className="cursor-pointer text-[#8707ff]">{t("statistics")}</summary>
                  <div className="mt-1 space-y-1">
                    {selectedPlatform === "STEAM MARKET" ? (
                      <>
                        <p>{t("mean")}: {getConverted(item.mean_price ?? 0)} {currencySymbol}</p>
                        <p>{t("median")}: {getConverted(item.median_price ?? 0)} {currencySymbol}</p>
                        <p>{t("safe")}: {getConverted(item.safe ?? 0)} {currencySymbol}</p>
                        <p>{t("sold24h")}: {item.sold_24h ?? "—"}</p>
                        <p>{t("sold7d")}: {item.sold_7d ?? "—"}</p>
                        <p>{t("sold30d")}: {item.sold_30d ?? "—"}</p>
                        <p>{t("sold90d")}: {item.sold_90d ?? "—"}</p>
                        <p>{t("volume")}: {item.avg_daily_volume ?? "—"}</p>
                        {item.unstable && (
                          <p className="text-red-400">
                            ⚠️ {t("unstable")}: {item.unstable_reason || "—"}
                          </p>
                        )}
                      </>
                    ) : selectedPlatform === "MARKET CS:GO" ? (
                      <p>{t("sold7d")}: {item.popularity ?? "—"}</p>
                    ) : (
                      <p>{t("noStats")}</p>
                    )}
                  </div>
                </details>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
