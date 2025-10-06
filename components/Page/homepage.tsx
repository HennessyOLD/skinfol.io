// components/Page/homepage.tsx
"use client"

import React, { useEffect, useMemo, useState } from "react"
import nextDynamic from "next/dynamic"
import type { SteamAPIItem, ShortItemData } from "@/types"

// 🔁 Динамические компоненты
const Topbar = nextDynamic(() => import("@/components/TOPbars/Topbar"), { ssr: false })
const SidebarFilters = nextDynamic(() => import("@/components/TOPbars/SidebarFilters"), { ssr: false })
import PopularSection from "@/components/popular/PopularPage"
const YandexAd = nextDynamic(() => import("@/components/yandexAD/YandexAd"), { ssr: false })

type TopbarFilterItem = {
  key: string
  value: string
}

function transformItemToData(item: SteamAPIItem): ShortItemData {
  return {
    market_name: item.market_name,
    market_hash_name: item.market_hash_name,
    image: item.image,
    collection: "Не указано",
    price_by_condition: {
      Default: item.latest ?? 0,
    },
    delta_7d: item.safe_7d ?? 0,
    delta_30d: item.safe_30d ?? 0,
    listings: [],
  }
}

const languages = ["RU", "EN"]
const currencies = ["RUB", "USD"]

const leftAdIds = [
  "R-A-16488341-1",
  "R-A-16488341-2",
  "R-A-16488341-4",
  "R-A-16488341-5",
  "R-A-16488341-6",
  "R-A-16488341-7",
  "R-A-16488341-8",
  "R-A-16488341-9",
  "R-A-16488341-10",
  "R-A-16488341-11",
  "R-A-16488341-12",
  "R-A-16488341-13",
  "R-A-16488341-14",
  "R-A-16488341-15",  
]
const rightAdIds = [
  "R-A-16488341-16",
  "R-A-16488341-17",
  "R-A-16488341-18",
  "R-A-16488341-19",
  "R-A-16488341-21",
  "R-A-16488341-22",
  "R-A-16488341-23",
  "R-A-16488341-24",
  "R-A-16488341-25",
  "R-A-16488341-26",
  "R-A-16488341-27",
  "R-A-16488341-28",
  "R-A-16488341-29",
  "R-A-16488341-30",
]

export default function HomePage() {
  const [user, setUser] = useState<any | null>(null)
  const [selectedPlatform, setSelectedPlatform] = useState<"STEAM MARKET" | "MARKET CS:GO">("STEAM MARKET")
  const [filtersAreReady, setFiltersAreReady] = useState(false)
  const [language, setLanguage] = useState("RU")
  const [currency, setCurrency] = useState("USD")

  const [topbarFilters, setTopbarFilters] = useState<TopbarFilterItem[]>([])
  const [sidebarFilters, setSidebarFilters] = useState<TopbarFilterItem[]>([])

  // ✅ Загружаем фильтры
  useEffect(() => {
    try {
      const savedTopbar = localStorage.getItem("topbarFilters")
      if (savedTopbar) {
        const parsed = JSON.parse(savedTopbar)

        // ✅ Преобразуем из объекта в массив [{ key, value }]
        if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
          const converted: TopbarFilterItem[] = Object.entries(parsed)
            .filter(([, value]) => typeof value === "string" && value !== "")
            .map(([key, value]) => ({
              key,
              value: value as string, // 👈 явно указываем, что это string
            }))
          setTopbarFilters(converted)
        }
      }

      const savedSidebar = localStorage.getItem("sidebarFilters")
      if (savedSidebar) {
        const parsed = JSON.parse(savedSidebar)
        if (Array.isArray(parsed) && parsed.every(f => typeof f.key === "string" && typeof f.value === "string")) {
          setSidebarFilters(parsed)
        }
      }
    } catch (err) {
      console.warn("❌ Не удалось загрузить фильтры:", err)
    } finally {
      setFiltersAreReady(true)
    }
  }, [])

  // ✅ Язык и валюта
  useEffect(() => {
    const savedLang = localStorage.getItem("lang")
    const savedCur = localStorage.getItem("currency")
    if (savedLang && languages.includes(savedLang)) setLanguage(savedLang)
    if (savedCur && currencies.includes(savedCur)) setCurrency(savedCur)
  }, [])

  // ✅ Объединённые фильтры
  const externalFilters: TopbarFilterItem[] = useMemo(() => {
    const seen = new Set<string>()
    return [...sidebarFilters, ...topbarFilters].filter((f) => {
      const id = `${f.key}:${f.value}`
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
  }, [topbarFilters, sidebarFilters])

  // ✅ Изменения отдельно
  const handleTopbarFiltersChange = (newFilters: TopbarFilterItem[]) => {
    setTopbarFilters(newFilters)
    localStorage.setItem("topbarFilters", JSON.stringify(newFilters))
  }

  const handleSidebarFiltersChange = (newFilters: TopbarFilterItem[]) => {
    setSidebarFilters(newFilters)
    localStorage.setItem("sidebarFilters", JSON.stringify(newFilters))
  }

  const handleLogin = () => setUser({ username: "SteamUser", avatar: "/steam-avatar.png" })
  const handleLogout = () => setUser(null)

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Фон и градиент */}
      <div className="fixed inset-0 -z-10">
        <div className="w-full h-full bg-[url('/bg/dust2.jpg')] bg-cover bg-center bg-no-repeat" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1F002D]/75 to-black pointer-events-none" />
      </div>

      <div className="flex flex-col 2xl:flex-row justify-center gap-0 2xl:gap-6 px-2 pt-4">
        {/* Левая реклама */}
        <div className="hidden 2xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {leftAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>

        {/* Контент */}
        <div className="flex flex-col min-h-screen bg-black/50 w-full -mt-4 px-2 sm:px-4 2xl:max-w-1250 2xl:mx-auto 3xl:max-w-1400 3xl:mx-auto">
          <Topbar
            user={user}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
            language={language}
            setLanguage={setLanguage}
            currency={currency}
            setCurrency={setCurrency}
            onFiltersApply={(filters) => {
              const converted = Object.entries(filters)
                .filter(([_, value]) => value !== "")
                .map(([key, value]) => ({ key, value }))
              handleTopbarFiltersChange(converted)
              setFiltersAreReady(true)
            }}
          />

          {filtersAreReady && (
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
          )}

          <main className="w-full py-4 sm:py-6">
            <PopularSection
              language={language}
              currency={currency}
              selectedPlatform={selectedPlatform}
              selectedFilters={externalFilters}
              filtersAreReady={filtersAreReady}
            />
          </main>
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
