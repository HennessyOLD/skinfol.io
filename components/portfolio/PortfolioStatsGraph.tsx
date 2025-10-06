"use client"

import "chartjs-adapter-date-fns"

import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Filler,
  Legend,
  ChartOptions,
  TimeScale,
} from "chart.js"

import { Line } from "react-chartjs-2"
import { parse, format, isValid } from "date-fns"
import { ru } from "date-fns/locale"
import React, { useMemo } from "react"
import { useExchangeRate } from "@/components/hooks/useExchangeRate"
import { PortfolioItem, HistoryMap } from "@/types"

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  TimeScale,       // ⬅️ регистрируем!
  PointElement,
  Tooltip,
  Filler,
  Legend
)

type HistoryRange = "15" | "30" | "90" | "360" | "all0"

interface GraphPoint {
  date: string
  price: number
  volume: number
  invested: number | null
}

interface Props {
  items: PortfolioItem[]
  selectedRange: HistoryRange
  currency: string
  selectedFolders: string[]
  historyMap: HistoryMap
}

const PortfolioStatsGraph: React.FC<Props> = ({
  items,
  selectedRange,
  currency,
  selectedFolders,
  historyMap,
}) => {
  const exchangeRate = useExchangeRate(currency) ?? 1
  const currencySymbol = { USD: "$", RUB: "\u20bd", EUR: "€" }[currency] || "$"

  const filteredItems = items.filter((item) =>
    selectedFolders.includes(item.folder || "Основной")
  )

  const mergedHistory = useMemo(() => {
    const priceMap = new Map<string, { price: number; volume: number; count: number }>()
    const investmentMap = new Map<string, number>()
    const allDatesSet = new Set<string>()

    for (const item of filteredItems) {
      const history = historyMap[item.hash_name]?.[selectedRange] ?? []
      const itemInvested = item.buy_price * item.amount * exchangeRate
      const buyKey = format(new Date(item.buy_date), "yyyy-MM-dd")

      for (const h of history) {
        const parsed = parse(h.date, "MMM dd yyyy", new Date())
        const key = isValid(parsed) ? format(parsed, "yyyy-MM-dd") : h.date
        allDatesSet.add(key)

        if (!priceMap.has(key)) priceMap.set(key, { price: 0, volume: 0, count: 0 })

        const entry = priceMap.get(key)!
        entry.price += h.price * item.amount * exchangeRate
        entry.volume += h.volume
        entry.count += 1
      }

      for (const dateStr of allDatesSet) {
        if (dateStr >= buyKey) {
          investmentMap.set(dateStr, (investmentMap.get(dateStr) ?? 0) + itemInvested)
        }
      }
    }

    const allDates = Array.from(allDatesSet).sort()
    return allDates.map((date) => ({
      x: date,
      y: priceMap.get(date)?.price ?? 0,
      invested: investmentMap.get(date) ?? null,
    }))
  }, [filteredItems, selectedRange, exchangeRate, historyMap])

  if (!mergedHistory.length) {
    return (
      <div className="mt-4 w-full h-40 flex items-center justify-center text-white/40 text-sm">
        Нет данных для отображения графика
      </div>
    )
  }

  const allYValues = mergedHistory.flatMap((p) => [p.y ?? 0, p.invested ?? 0])
  const yMin = Math.floor(Math.min(...allYValues) * 0.75)
  const yMax = Math.ceil(Math.max(...allYValues) * 1.25)

  const data = {
    datasets: [
      {
        label: "Инвестировано",
        data: mergedHistory.map((p) => ({ x: p.x, y: p.invested ?? 0 })),
        borderColor: "#45004f",
        backgroundColor: (ctx) => {
          const { ctx: context, chartArea } = ctx.chart
          if (!context || !chartArea) return "rgba(69, 0, 79, 0.2)"
          const gradient = context.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, "rgba(69, 0, 79, 0.4)")
          gradient.addColorStop(1, "rgba(69, 0, 79, 0)")
          return gradient
        },
        fill: true,
        pointRadius: 0,
        borderWidth: 1,
        tension: 0.3,
      },
      {
        label: "Цена",
        data: mergedHistory.map((p) => ({ x: p.x, y: p.y })),
        borderColor: "#ffffff",
        backgroundColor: "#ffffff",
        fill: false,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 3,
        pointHoverBorderColor: "#fff",
        pointHoverBackgroundColor: "#ffffff",
        pointHoverBorderWidth: 2,
        borderWidth: 2,
      },
    ],
  }

  const isMobile = typeof window !== "undefined" && window.innerWidth <= 640

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    layout: isMobile ? { padding: { left: 0, right: 0, top: 0, bottom: 0 } } : undefined,
    plugins: {
      tooltip: {
          callbacks: {
            title: (ctx: any) => {
              const raw = ctx[0].label?.replace("-f", "")
              const parsed = parse(raw, "yyyy-MM-dd", new Date())

              return isValid(parsed)
                ? selectedRange === "360" || selectedRange === "all0"
                  ? format(parsed, "LLLL yyyy", { locale: ru })
                  : format(parsed, "d MMMM yyyy", { locale: ru })
                : raw
            },
          label: (ctx: any) => {
            const label = ctx.dataset.label || ""
            const value = ctx.parsed.y
            return label === "Продажи"
              ? `${label}: ${value} шт.`
              : `${label}: ${value.toFixed(2)} ${currencySymbol}`
          },
        },
        backgroundColor: "#0f172a",
        borderColor: "#8707ff",
        borderWidth: 1,
        titleColor: "#00ffe3",
        bodyColor: "#ffffff",
        padding: 10,
      },
      legend: { display: false },
    },
    scales: {
      x: {
        type: "time",
        time: {
          parser: "yyyy-MM-dd",
          unit: selectedRange === "360" || selectedRange === "all0" ? "month" : "day",
          displayFormats: {
            day: "d MMM",
            month: "LLL yy",
          },
          tooltipFormat: "d MMMM yyyy",
        },
        grid: { display: false },
        offset: false,
        ticks: {
          color: "#fff",
          font: { size: 11, weight: "500" },
          maxRotation: 25,
        },
      },
      y: {
        display: !isMobile,
        ticks: {
          callback: (val: number) => (isMobile ? "" : `${val.toFixed(2)} ${currencySymbol}`),
          color: "#fff",
          font: { size: 11, weight: "500" },
        },
        grid: { display: !isMobile },
        ...(isMobile ? {} : { min: yMin, max: yMax }),
      },
    },
  }

  return (
    <div className="mt-4 w-full max-w-full sm:max-w-[640px] md:max-w-[768px] lg:max-w-[960px] xl:max-w-[1100px] 2xl:max-w-[1200px] mx-auto
                h-[240px] sm:h-[280px] md:h-[320px] lg:h-[320px] xl:h-[320px] 2xl:h-[320px]
                relative flex items-center rounded-[10px] border-2 border-[#8707ff] overflow-hidden">
      <Line data={data} options={options} updateMode="none" redraw />
    </div>
  )
}

export default PortfolioStatsGraph