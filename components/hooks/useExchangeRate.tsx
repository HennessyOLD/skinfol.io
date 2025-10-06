"use client"

import { useEffect, useState } from "react"
import axios from "axios"

export function useExchangeRate(currency: string) {
  const [rate, setRate] = useState<number>(1)

  useEffect(() => {
    if (currency === "USD") {
      setRate(1)
      return
    }

    async function fetchRate() {
      try {
        const res = await axios.get("https://open.er-api.com/v6/latest/USD")
        const value = res.data?.rates?.[currency]
        if (value) {
          setRate(value)
        } else {
          console.warn("Курс не найден:", currency)
        }
      } catch (err) {
        console.error("Ошибка при получении курса валют:", err)
        setRate(1)
      }
    }

    fetchRate()
  }, [currency])

  return rate
}
