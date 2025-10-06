"use client"
// hooks/usePortfolioItems.ts
import useSWR from "swr"
import axios from "axios"
import type { PortfolioItem } from "@/types"

const fetcher = (url: string) => axios.get(url).then(res => res.data)

export function usePortfolioItems(userId: number | null) {
  const shouldFetch = Boolean(userId)

  const { data, error, isLoading, mutate } = useSWR<PortfolioItem[]>(
    shouldFetch ? `https://api.skinfol.io/items?user_id=${userId}` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60_000,        // Не делать повторный fetch чаще, чем 1 мин
      refreshInterval: 5 * 60_000,     // Обновлять каждые 5 минут в фоне
    }
  )

  return {
    items: data ?? [],
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}
