"use client"

import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react"
import axios from "axios"
import qs from "qs"
import { useRouter } from "next/navigation"
import type { SteamAPIItem } from "@/types"
import { useExchangeRate } from "@/components/hooks/useExchangeRate"
import { PopularTranslations, translations } from "@/translations/popular"
import dynamic from "next/dynamic"
import GlobalLoader from "../loader/GlobalLoader"

// 🧠 Динамические импорты
const PopularSectionControls = dynamic(() => import("./PopularSectionControls"), {
  ssr: false,
  loading: () => <GlobalLoader />,
})

const PopularGrid = dynamic(() => import("./PopularGrid"), {
  ssr: false,
  loading: () => <GlobalLoader />,
})

const PopularTable = dynamic(() => import("./PopularTable"), {
  ssr: false,
  loading: () => <GlobalLoader />,
})

const PopularMobile = dynamic(() => import("./PopularMobile"), {
  ssr: false,
  loading: () => <GlobalLoader />,
})

export type SortOption =
  | "popularity"
  | "price_desc"
  | "price_asc"
  | "avg_price_desc"
  | "avg_price_asc"
  | "date_new"
  | "date_old"
  | "alphabet_asc"
  | "alphabet_desc"

function parseSort(sortBy: SortOption) {
  if (sortBy.endsWith("_desc")) {
    return {
      sort_by: sortBy.replace(/_desc$/, ""),
      order: "desc",
    }
  }
  if (sortBy.endsWith("_asc")) {
    return {
      sort_by: sortBy.replace(/_asc$/, ""),
      order: "asc",
    }
  }
  if (sortBy === "popularity") {
    return { sort_by: "sold_7d", order: "desc" }
  }
  return { sort_by: sortBy, order: "desc" }
}

interface PopularSectionProps {
  language: string
  currency: string
  selectedPlatform: "STEAM MARKET" | "MARKET CS:GO"
  filtersAreReady: boolean
  selectedFilters: Array<{ key: string; value: string }>
  initialItems?: SteamAPIItem[] // 👈 новое
}

export default function PopularSection({
  language,
  currency,
  selectedPlatform,
  selectedFilters,
  filtersAreReady,
  initialItems = [],
}: PopularSectionProps & { initialItems?: SteamAPIItem[] }) {
  const isClient = typeof window !== "undefined"

  // ✅ один раз объявляем items
  const [items, setItems] = useState<SteamAPIItem[]>(initialItems)

  const hasFetchedOnce = useRef(false)

  const [isLoadingItems, setIsLoadingItems] = useState(initialItems.length === 0)
  const [showButton, setShowButton] = useState(false)
  const normalizedFilters = useMemo(() => selectedFilters, [selectedFilters])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const exchangeRate = useExchangeRate(currency)

  // Символ валюты в зависимости от валюты
  const currencySymbol = {
    USD: "$",
    RUB: "₽",
    EUR: "€",
  }[currency] || "$"

  // Функция для получения перевода на основе ключа
  const t = (key: keyof PopularTranslations) => translations[language]?.[key] || key

  const getConverted = (price: number): string => {
    if (!price || !exchangeRate) return "—"
    return (price * exchangeRate).toFixed(2)
  }

  const [viewMode, setViewMode] = useState<"grid" | "table">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("viewMode")
      return saved === "table" ? "table" : "grid"
    }
    return "grid"
  })

  const [itemsToShow, setItemsToShow] = useState<number>(() => {
    if (isClient) {
      const saved = localStorage.getItem("itemsToShow")
      return saved ? Number(saved) : 40
    }
    return 24
  })

  const [sortBy, setSortBy] = useState<SortOption>(() => {
    if (isClient) {
      const saved = localStorage.getItem("sortBy")
      return saved ? (saved as SortOption) : "popularity"
    }
    return "popularity"
  })

  const [debouncedSortBy, setDebouncedSortBy] = useState(sortBy)
  const [debouncedItemsToShow, setDebouncedItemsToShow] = useState(itemsToShow)

  const isFirstRenderSortBy = useRef(true)
  const isFirstRenderItems = useRef(true)

  useEffect(() => {
    if (isFirstRenderSortBy.current) {
      isFirstRenderSortBy.current = false
      setDebouncedSortBy(sortBy) // без задержки при первой загрузке
      return
    }

    const handler = setTimeout(() => {
      setDebouncedSortBy(sortBy)
    }, 300)

    return () => clearTimeout(handler)
  }, [sortBy])

  useEffect(() => {
    if (isFirstRenderItems.current) {
      isFirstRenderItems.current = false
      setDebouncedItemsToShow(itemsToShow) // тоже без задержки при первом рендере
      return
    }

    const handler = setTimeout(() => {
      setDebouncedItemsToShow(itemsToShow)
    }, 300)

    return () => clearTimeout(handler)
  }, [itemsToShow])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("sortBy", sortBy)
    }
  }, [sortBy])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("itemsToShow", itemsToShow.toString())
    }
  }, [itemsToShow])

  const offsetRef = useRef(0)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const fetchInitialItems = useCallback(
    async (
      sortByParam: SortOption,
      limit: number,
      platform: "STEAM MARKET" | "MARKET CS:GO",
      filters: { key: string; value: string }[]
    ) => {
      try {
        const allowedCurrencies = ["usd", "rub", "eur"]
        const normCurrency = currency.toLowerCase().replace("usdt", "usd")
        const finalCurrency = allowedCurrencies.includes(normCurrency) ? normCurrency : "usd"

        const { sort_by, order } = parseSort(sortByParam)

        const params: Record<string, any> = {
          limit,
          language: language.toLowerCase(),
          platform,
          currency: finalCurrency,
          sort_by,
          order,
        }

        filters.forEach(({ key, value }) => {
          if (key && value) {
            params[key.toLowerCase()] = value
          }
        })

        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/skins_search`, {
          params,
          paramsSerializer: (params) => qs.stringify(params, { arrayFormat: "repeat" }),
        })

        const data = res.data
        const initialItems: SteamAPIItem[] = data.initial_items || []
        const delayedItems: SteamAPIItem[] = data.delayed_items || []

        return {
          initialItems,
          delayedItems,
          total: data.total,
        }
      } catch (error) {
        console.error("❌ Ошибка загрузки предметов:", error)
        return null
      }
    },
    [language, currency]
  )

  const fetchMoreItems = useCallback(
    async (
      offsetParam: number,
      sortByParam: SortOption,
      limit: number,
      platform: "STEAM MARKET" | "MARKET CS:GO",
      filters: { key: string; value: string }[]
    ) => {
      try {
        const allowedCurrencies = ["usd", "rub", "eur"]
        const normCurrency = currency.toLowerCase().replace("usdt", "usd")
        const finalCurrency = allowedCurrencies.includes(normCurrency) ? normCurrency : "usd"

        const { sort_by, order } = parseSort(sortByParam)

        const params: Record<string, any> = {
          limit,
          offset: offsetParam,
          language: language.toLowerCase(),
          platform,
          currency: finalCurrency,
          sort_by,
          order,
        }

        filters.forEach(({ key, value }) => {
          const k = key?.trim().toLowerCase()
          const v = value?.trim()
          if (k && v) params[k] = v
        })

        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/skins_search`, {
          params,
          paramsSerializer: (params) =>
            qs.stringify(params, { arrayFormat: "repeat" }),
        })

        const data = res.data
        const initialItems: SteamAPIItem[] = data.initial_items || []
        const delayedItems: SteamAPIItem[] = data.delayed_items || []

        return {
          initialItems,
          delayedItems,
          total: data.total,
        }
      } catch (error) {
        console.error("❌ Ошибка при загрузке дополнительных предметов:", error)
        return null
      }
    },
    [language, currency]
  )

  useEffect(() => {
    if (!filtersAreReady) return

    let cancelled = false

    const loadData = async () => {
      setLoading(true)
      offsetRef.current = 0
      try {
        const result = await fetchInitialItems(
          debouncedSortBy,
          debouncedItemsToShow,
          selectedPlatform,
          normalizedFilters
        )
        if (cancelled || !result) return

        // ⚡️ объединяем initialItems и delayedItems
        const combined = [
          ...(result.initialItems || []),
          ...(result.delayedItems || []),
        ]

        setItems(combined)
        setTotalCount(result.total || combined.length)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setIsLoadingItems(false) // ✅ снимаем лоадер
        }
      }
    }

    loadData()
    return () => {
      cancelled = true
    }
  }, [
    debouncedSortBy,
    debouncedItemsToShow,
    normalizedFilters,
    selectedPlatform,
    fetchInitialItems,
    language,
    filtersAreReady,
  ])

  const displayedItems = useMemo(() => {
    if (!Array.isArray(items)) return []

    const sliced = items.slice(0, itemsToShow)

    if (sortBy === "alphabet_asc") {
      return [...sliced].sort((a, b) => a.market_name.localeCompare(b.market_name, "en"))
    }
    if (sortBy === "alphabet_desc") {
      return [...sliced].sort((a, b) => b.market_name.localeCompare(a.market_name, "en"))
    }

    return sliced
  }, [items, itemsToShow, sortBy])

  const router = useRouter()

  const loadMore = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault()
    e?.stopPropagation()

    if (loading || items.length >= totalCount) return

    setLoading(true)

    try {
      const data = await fetchMoreItems(
        offsetRef.current,
        debouncedSortBy,
        itemsToShow,
        selectedPlatform,
        normalizedFilters
      )

      if (!data) {
        setLoading(false)
        return
      }

      const { initialItems = [], delayedItems = [], total } = data
      const combinedItems = [...initialItems, ...delayedItems]

      if (combinedItems.length === 0) {
        setLoading(false)
        return
      }

      const newItems = [...items, ...combinedItems]
      const newItemsToShow = itemsToShow + combinedItems.length
      offsetRef.current += combinedItems.length

      setItems(newItems)
      setItemsToShow(newItemsToShow)
      setTotalCount(typeof total === "number" ? total : newItems.length)
    } catch (err) {
      console.warn("❌ Ошибка при подгрузке:", err)
    } finally {
      setLoading(false)
      setIsLoadingItems(false)
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }

  useEffect(() => {
    if (items.length > 0 && totalCount > items.length) {
      const timer = setTimeout(() => setShowButton(true), 5000)
      return () => clearTimeout(timer)
    } else {
      setShowButton(false)
    }
  }, [items.length, totalCount])


  return (
    <section className="flex-1 px-4 sm:px-6 py-4">
      <PopularSectionControls
        t={t}
        sortBy={sortBy}
        setSortBy={(val: string) => setSortBy(val as SortOption)} // <== фикс
        itemsToShow={itemsToShow}
        setItemsToShow={setItemsToShow}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />
      {isLoadingItems ? (
        <div className="relative w-full">
          <GlobalLoader />
        </div>
      ) : viewMode === "grid" ? (
        <PopularGrid
          items={displayedItems}
          currency={currency}
          currencySymbol={currencySymbol}
          selectedPlatform={selectedPlatform}
          t={t}
          exchangeRate={exchangeRate}
          getConverted={getConverted}
        />
      ) : (
        <>
          <PopularTable
            items={displayedItems}
            currency={currency}
            currencySymbol={currencySymbol}
            selectedPlatform={selectedPlatform}
            t={t}
            exchangeRate={exchangeRate}
            getConverted={getConverted}
          />
          <PopularMobile
            items={displayedItems}
            currency={currency}
            currencySymbol={currencySymbol}
            selectedPlatform={selectedPlatform}
            t={t}
            exchangeRate={exchangeRate}
            getConverted={getConverted}
          />
        </>
      )}
      <div className="my-6 flex justify-center">
        <button
          type="button"
          onClick={loadMore}
          className="w-full sm:w-auto bg-[#8707ff] text-black font-semibold px-6 py-2 rounded hover:brightness-110 active:scale-95 transition text-sm sm:text-base"
          disabled={loading || !showButton}
          style={{
            opacity: showButton ? 1 : 0,
            pointerEvents: showButton ? "auto" : "none",
            transition: "opacity 0.3s ease",
          }}
        >
          {loading ? t("loading") : t("loadMore")}
        </button>
      </div>
    </section>
  )
}
