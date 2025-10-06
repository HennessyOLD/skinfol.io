"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"
import { LayoutGrid } from "lucide-react"
import type { SteamAPIItem } from "@/types"

interface PopularGridProps {
  items: SteamAPIItem[]
  currency: string
  currencySymbol: string
  selectedPlatform: "STEAM MARKET" | "MARKET CS:GO"
  getConverted: (price: number) => string
  t: (key: string) => string
  exchangeRate: number
}

function mapToLocalImage(url: string | null | undefined): string {
  if (!url) return "/images/cs2.svg"

  try {
    const decoded = decodeURIComponent(url)

    // ищем "/static/"
    const idx = decoded.indexOf("/static/")
    if (idx === -1) return "/images/cs2.svg"

    // путь относительно public
    let localPath = decoded.slice(idx) // например /static/panorama/images/...

    // заменить .png / .PNG на .webp
    localPath = localPath.replace(/\.png$/i, ".webp")

    return localPath
  } catch (e) {
    console.error("mapToLocalImage error:", e)
    return "/images/cs2.svg"
  }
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

export default function PopularGrid({
  items,
  currency,
  currencySymbol,
  selectedPlatform,
  getConverted,
  exchangeRate,
  t,
}: PopularGridProps) {
  return (
    <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const itemLink =
          selectedPlatform === "STEAM MARKET"
            ? `https://steamcommunity.com/market/listings/730/${encodeURIComponent(item.market_hash_name)}`
            : `https://market.csgo.com/item/${encodeURIComponent(item.market_hash_name)}`

        const itemIcon =
          selectedPlatform === "STEAM MARKET"
            ? "/icons/steam.svg"
            : "/icons/marketcsgo.svg"

        const currentPrice = item.latest ?? item.price ?? 0

        return (
            <Link
              key={item.market_hash_name}
              href={`/item/${slugify(item.market_hash_name)}`}
              prefetch={false}
              className="relative flex flex-col bg-gradient-to-br from-[#1e0032]/30 to-[#240036]/30 border border-[#8707ff]/20 p-3 sm:p-4 rounded-md shadow-sm hover:shadow-[#8707ff]/30 transition cursor-pointer"
            >
            {/* Название предмета */}
            <div className="text-white font-bold text-sm sm:text-sm leading-tight mb-2 sm:mb-3 whitespace-normal break-words">
              {item.market_hash_name}
            </div>

            {/* Обёртка: изображение + инфо */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div
                className="w-24 sm:w-28 aspect-square rounded-sm overflow-hidden border-2 flex-shrink-0 mx-auto sm:mx-0"
                style={{ borderColor: item.border_color || "#333" }}
              >
                <Image
                  src={mapToLocalImage(item.image)}
                  alt={item.market_name}
                  width={112}
                  height={112}
                  sizes="(max-width: 768px) 92px, 112px"
                  quality={70}
                  priority
                  fetchPriority="high"
                  className="object-contain"
                />
              </div>

              <div className="text-white text-sm sm:text-xs font-medium grid grid-cols-2 gap-x-4 gap-y-2 leading-tight">
                <div className="flex flex-col">
                  <span className="opacity-80">{t("price")}:</span>
                  <span>{getConverted(currentPrice)} {currencySymbol}</span>
                </div>
                <div className="flex flex-col">
                  <span className="opacity-80">{t("avgPrice")}:</span>
                  <span>{getConverted(item.avg_price ?? 0)} {currencySymbol}</span>
                </div>
                <div className="flex flex-col">
                  <span className="opacity-80">{t("minPrice")}:</span>
                  <span>{getConverted(item.min_price ?? 0)} {currencySymbol}</span>
                </div>
                <div className="flex flex-col">
                  <span className="opacity-80">{t("maxPrice")}:</span>
                  <span>{getConverted(item.max_price ?? 0)} {currencySymbol}</span>
                </div>
              </div>
            </div>

            <a
              href={itemLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Открыть ${item.market_hash_name} в ${selectedPlatform}`}
              className="absolute top-2 right-2 p-2 sm:p-3 rounded-lg hover:bg-[#8707ff]/20 transition"
            >
              <Image
                src={itemIcon}
                alt=""
                role="presentation"
                width={20}
                height={20}
                className={`w-5 h-5 object-contain opacity-80 hover:opacity-100 ${
                  itemIcon.includes("marketcsgo") ? "invert brightness-0" : ""
                }`}
              />
            </a>

            <div className="absolute bottom-2 right-2 group">
              <LayoutGrid
                size={20}
                className="w-5 h-5 opacity-80 hover:opacity-100 cursor-pointer text-[#8707ff]"
                strokeWidth={1.8}
              />
              <div className="hidden group-hover:block absolute bottom-full right-0 mb-2 w-64 bg-[#1b1b2f] text-white text-xs rounded-md shadow-xl p-3 z-50">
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
                    <p>{t("noStats")}</p>
                  )}
                </div>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}