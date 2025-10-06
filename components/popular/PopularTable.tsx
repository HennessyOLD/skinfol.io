"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { LayoutGrid } from "lucide-react"
import type { SteamAPIItem } from "@/types"
import { PopularTranslations } from "@/translations/popular"

interface Props {
  items: SteamAPIItem[]
  currencySymbol: string
  selectedPlatform: "STEAM MARKET" | "MARKET CS:GO"
  getConverted: (price: number) => string
  currency: string
  t: (key: keyof PopularTranslations) => string
  exchangeRate: number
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

export default function PopularTable({
  items,
  currencySymbol,
  selectedPlatform,
  getConverted,
  currency,
  exchangeRate,
  t,
}: Props) {
  return (
    <div className="mt-4 w-full">
      <div className="hidden sm:block overflow-x-auto rounded-xl">
        <table className="min-w-[800px] w-full text-xs text-left text-white bg-[#8707ff]/10 border-separate border-spacing-0">
          <thead className="bg-[#8707ff]/20">
            <tr>
              <th className="px-4 py-2">Название</th>
              <th className="px-4 py-2">Цена</th>
              <th className="px-4 py-2">Ср. цена</th>
              <th className="px-4 py-2">Мин / Макс</th>
              <th className="px-4 py-2">Статистика</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const currentPrice = item.latest ?? item.price ?? 0
              const itemLink = `/item/${slugify(item.market_hash_name)}`

              return (
                <tr
                  key={item.name_id}
                  className="border-b border-white/5 hover:bg-[#2a0044] transition"
                >
                  <td className="px-4 py-3 whitespace-nowrap font-medium">
                    <Link href={itemLink} className="hover:underline">
                      {item.market_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {getConverted(currentPrice)} {currencySymbol}
                  </td>
                  <td className="px-4 py-3">
                    {getConverted(item.avg_price ?? 0)} {currencySymbol}
                  </td>
                  <td className="px-4 py-3">
                    {getConverted(item.min_price ?? 0)} / {getConverted(item.max_price ?? 0)} {currencySymbol}
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative group w-5 h-5">
                      <LayoutGrid
                        size={20}
                        className="w-5 h-5 opacity-80 hover:opacity-100 cursor-pointer text-[#8707ff]"
                        strokeWidth={1.8}
                      />
                      <div className="hidden group-hover:block absolute top-full right-0 mt-2 w-72 bg-[#1b1b2f] text-white text-xs rounded-md shadow-xl p-3 z-50">
                        <div className="font-semibold mb-1">{t("statistics")}</div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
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
                                <p className="col-span-2 text-red-400">
                                  ⚠️ {t("unstable")}: {item.unstable_reason || "—"}
                                </p>
                              )}
                            </>
                          ) : selectedPlatform === "MARKET CS:GO" ? (
                            <p>{t("sold7d")}: {item.popularity ?? "—"}</p>
                          ) : (
                            <p className="col-span-2">{t("noStats")}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}