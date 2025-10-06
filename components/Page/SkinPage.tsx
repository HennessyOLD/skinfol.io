"use client"

export const dynamic = "force-dynamic"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import axios from "axios"
import type { ItemInfoBlock, HistoryEntry } from "@/types"

// ✅ Переименовали dynamic во избежание конфликта
import nextDynamic from "next/dynamic"
import GlobalLoader from "../loader/GlobalLoader"

const Topbar = nextDynamic(() => import("@/components/TOPbars/Topbar"), {
  ssr: false,
})

const SidebarFilters = nextDynamic(() => import("@/components/TOPbars/SidebarFilters"), {
  ssr: false,
})

const ItemDetails = nextDynamic(() => import("@/components/skinpage/ItemDetails"), {
  ssr: false,
})

const YandexAd = nextDynamic(() => import("@/components/yandexAD/YandexAd"), {
  ssr: false,
})

const leftAdIds = ["R-A-16488341-1", "R-A-16488341-6"]
const rightAdIds = ["R-A-16488341-16", "R-A-16488341-17"]

function parseSteamHistory(prices?: [string, number, number][]): HistoryEntry[] {
  if (!prices) return []
  return prices.map(([date, price, volume]) => ({
    date,
    price: Number(price),
    volume: Number(volume),
  }))
}

function transformItemToData(item: ItemInfoBlock): ItemInfoBlock {
  return {
    name: item.name ?? "",
    description: item.description ?? "",
    type: item.type ?? "",
    rarity: item.rarity ?? "",
    collection: item.collection ?? "",

    market_hash_name: item.market_hash_name ?? "",
    market_name: item.market_name ?? "",
    image: typeof item.image === "string" && item.image.trim() !== "" ? item.image : "/default.png",
    latest: item.latest ?? 0,

    popularity: item.popularity ?? 0,
    market_price: item.market_price ?? 0,
    market_avg_price: item.market_avg_price ?? 0,
    market_max_price: item.market_max_price ?? 0,
    market_min_price: item.market_min_price ?? 0,

    buy_price: item.buy_price ?? 0,
    amount: item.amount ?? 0,
    buy_date: item.buy_date ?? new Date(),

    min_float: item.min_float ?? undefined,
    max_float: item.max_float ?? undefined,
    case_list: item.case_list ?? [],

    min_price: item.min_price ?? 0,
    max_price: item.max_price ?? 0,
    avg_price: item.avg_price ?? 0,
    mean_price: item.mean_price ?? 0,
    median_price: item.median_price ?? 0,

    safe: item.safe ?? 0,
    safe_24h: item.safe_24h ?? 0,
    safe_7d: item.safe_7d ?? 0,
    safe_30d: item.safe_30d ?? 0,
    safe_90d: item.safe_90d ?? 0,

    sold_24h: item.sold_24h ?? 0,
    sold_7d: item.sold_7d ?? 0,
    sold_30d: item.sold_30d ?? 0,
    sold_90d: item.sold_90d ?? 0,

    median_avg_prices_7days: item.median_avg_prices_7days ?? [],
    median_avg_prices_30days: item.median_avg_prices_30days ?? [],
    median_avg_prices_90days: item.median_avg_prices_90days ?? [],
    median_avg_prices_360days: item.median_avg_prices_360days ?? [],
    median_avg_prices_all0days: item.median_avg_prices_all0days ?? [],
    median_avg_prices_3650days: item.median_avg_prices_3650days ?? [],

    wear_name: item.wear_name ?? undefined,
    weapon: item.weapon ?? undefined,
    inspect_link: item.inspect_link ?? undefined,
    market_inspect_link: item.market_inspect_link ?? undefined,
    background_color: item.background_color ?? undefined,
    icon_service: item.icon_service ?? undefined,
  }
}

const languages = ["RU", "EN"]
const currencies = ["RUB", "USD"]

type TopbarFilterItem = {
  key: string
  value: string
}

export default function SkinPage({
  skinId,
  onNameChange,
}: {
  skinId: string
  onNameChange?: (name: string) => void
}) {
  const decodedSkinId = decodeURIComponent(skinId)


  const loadingSkins = useRef<Set<string>>(new Set())
  const [user, setUser] = useState<any | null>(null)
  const [selectedItem, setSelectedItem] = useState<ItemInfoBlock | null>(null)
  const [topbarFilters, setTopbarFilters] = useState<TopbarFilterItem[]>([])
  const [sidebarFilters, setSidebarFilters] = useState<TopbarFilterItem[]>([])
  const [filterSource, setFilterSource] = useState<"sidebar" | "topbar">("sidebar")
  const [selectedPlatform, setSelectedPlatform] = useState<"STEAM MARKET" | "MARKET CS:GO">("STEAM MARKET")
  const [filtersAreReady, setFiltersAreReady] = useState(false)
  const [language, setLanguage] = useState(() => localStorage.getItem("lang") || "RU")
  const [currency, setCurrency] = useState(() => localStorage.getItem("currency") || "USD")

  const lastSkinId = useRef<string | null>(null)
  const isLoading = useRef<boolean>(false)
  const controllerRef = useRef<AbortController | null>(null)
  
  const handleLogin = () => setUser({ username: "SteamUser", avatar: "/steam-avatar.png" })
  const handleLogout = () => setUser(null)

  const externalFilters: TopbarFilterItem[] = useMemo(() => {
    const seen = new Set<string>()
    return [...sidebarFilters, ...topbarFilters].filter((f) => {
      const id = `${f.key}:${f.value}`
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
  }, [sidebarFilters, topbarFilters])

  const handleSidebarFiltersChange = (newFilters: TopbarFilterItem[]) => {
    setSidebarFilters(newFilters)
    localStorage.setItem("sidebarFilters", JSON.stringify(newFilters))
  }

  useEffect(() => {
    const savedLang = localStorage.getItem("lang")
    const savedCur = localStorage.getItem("currency")
    if (savedLang && languages.includes(savedLang)) setLanguage(savedLang)
    if (savedCur && currencies.includes(savedCur)) setCurrency(savedCur)
  }, [])

  useEffect(() => {
    if (!decodedSkinId) return

    // Если уже грузим этот скин — игнор
    if (loadingSkins.current.has(decodedSkinId)) {
      return
    }

    // Если грузим новый скин — сбрасываем старые
    if (decodedSkinId !== lastSkinId.current && controllerRef.current) {
      controllerRef.current.abort()
    }

    const controller = new AbortController()
    controllerRef.current = controller
    lastSkinId.current = decodedSkinId
    isLoading.current = true
    loadingSkins.current.add(decodedSkinId)

    const fetchItem = async () => {
      try {
        const res = await axios.get(`https://api.skinfol.io/skins/${encodeURIComponent(decodedSkinId)}`, {
          params: { language: language.toLowerCase() },
          signal: controller.signal,
        })

        const transformed = transformItemToData(res.data)
        setSelectedItem(transformed)

        if (transformed.name && onNameChange) {
          onNameChange(transformed.name)
        }
      } catch (err: any) {
        if (err.name === "CanceledError") return
        console.error("Ошибка загрузки предмета:", err)
      } finally {
        isLoading.current = false
        loadingSkins.current.delete(decodedSkinId)
      }
    }

    fetchItem()
  }, [decodedSkinId, language])

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Фон и градиент */}
      <div className="fixed inset-0 -z-10">
        <div className="w-full h-full bg-[url('/bg/dust2.jpg')] bg-cover bg-center bg-no-repeat" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1F002D]/75 to-black pointer-events-none" />
      </div>

      {/* Контент и реклама */}
      <div className="flex flex-col 2xl:flex-row justify-center gap-0 2xl:gap-6 px-2 pt-4">
        
        {/* Левая реклама */}
        <div className="hidden 2xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {leftAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>

        {/* Центральная часть */}
        <div className="flex flex-col min-h-screen bg-black/50 w-full -mt-4 px-2 sm:px-4 2xl:max-w-1250 2xl:mx-auto 3xl:max-w-1400 3xl:mx-auto">
          <div className="w-full">
            <Topbar
              user={user}
              handleLogin={handleLogin}
              handleLogout={handleLogout}
              language={language}
              setLanguage={setLanguage}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>

          <div className="w-full">
            <SidebarFilters
              language={language}
              currency={currency}
              filtersAreReady={filtersAreReady}
              setFiltersAreReady={setFiltersAreReady}
              externalFilters={externalFilters}
              onExternalFiltersChange={handleSidebarFiltersChange}
              onPlatformChange={(platform) => setSelectedPlatform(platform)}
              topbarFilters={topbarFilters}
              setTopbarFilters={setTopbarFilters}
              sidebarFilters={sidebarFilters}
              setSidebarFilters={setSidebarFilters}              
            />
          </div>

          <div className="flex-1 flex justify-center w-full overflow-hidden py-4 sm:py-6">
            <main className="flex flex-col flex-grow w-full max-w-[1500px] px-4 sm:px-6 lg:px-12 py-6 sm:py-8 overflow-y-auto">
              {/* Контент */}
              {selectedItem ? (
                <ItemDetails item={selectedItem} language={language} currency={currency} />
              ) : (
                <GlobalLoader />
              )}
              
            </main>
          </div>
        </div>

        {/* Правая реклама */}
        <div className="hidden 2xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {rightAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>
      </div>
    </div>
  )
}
