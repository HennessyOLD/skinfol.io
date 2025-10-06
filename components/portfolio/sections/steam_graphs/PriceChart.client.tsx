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

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  Tooltip,
  Filler,
  Legend
)

interface HistoryPoint {
  date: string
  price: number
  volume: number
}

interface Props {
  history: HistoryPoint[]
  selectedRange: "15" | "30" | "90" | "360" | "all0"
  amount: number
  currency: string
  buyPrice?: number
  buyDate?: string | Date
}

const PriceChart: React.FC<Props> = ({
  history,
  selectedRange,
  amount,
  currency,
  buyPrice,
  buyDate
}) => {
  const exchangeRate = useExchangeRate(currency) ?? 1
  const currencySymbol = { USD: "$", RUB: "₽", EUR: "€" }[currency] || "$"

  const parsedHistory = useMemo(() => {
    const buyKey = buyDate ? format(new Date(buyDate), "yyyy-MM-dd") : null
    const result: {
      x: string
      y: number
      invested: number | null
      volume: number
    }[] = []

    let injected = false

    for (const { date, price, volume } of history) {
      const parsed = parse(date, "MMM dd yyyy", new Date())
      const key = isValid(parsed) ? format(parsed, "yyyy-MM-dd") : date
      const convertedPrice = price * amount * exchangeRate
      const isAfterBuy = buyKey && key >= buyKey && buyPrice
      const invested = isAfterBuy ? buyPrice! * amount * exchangeRate : null

      result.push({ x: key, y: convertedPrice, invested, volume })

      if (isAfterBuy && !injected && invested !== null) {
        result.push({
          x: key + "-f",
          y: convertedPrice,
          invested: invested + 0.001,
          volume,
        })
        injected = true
      }
    }

    // 🔑 здесь применяем выбранный диапазон
    if (selectedRange === "all0") return result
    const n = parseInt(selectedRange, 10)
    return result.slice(-n)
  }, [history, amount, buyPrice, buyDate, exchangeRate, selectedRange])

  if (!parsedHistory.length) {
    return (
      <div className="mt-4 w-full h-40 flex items-center justify-center text-white/40 text-sm">
        Нет данных для отображения графика
      </div>
    )
  }

  const allYValues = parsedHistory.flatMap((p) => [p.y ?? 0, p.invested ?? 0])
  const yMin = Math.floor(Math.min(...allYValues) * 0.75)
  const yMax = Math.ceil(Math.max(...allYValues) * 1.25)

  const isMobile = typeof window !== "undefined" && window.innerWidth <= 640

  const data = {
    datasets: [
      {
        label: "Инвестировано",
        data: parsedHistory.map((p) => ({ x: p.x, y: p.invested ?? 0 })),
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
        label: "Продажи",
        data: parsedHistory.map((p) => ({ x: p.x, y: p.volume })),
        borderColor: "#4b32c8",
        backgroundColor: (ctx) => {
          const { ctx: context, chartArea } = ctx.chart
          if (!context || !chartArea) return "rgba(75, 50, 200, 0.2)"
          const gradient = context.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, "rgba(75, 50, 200, 0.4)")
          gradient.addColorStop(1, "rgba(75, 50, 200, 0)")
          return gradient
        },
        fill: true,
        borderWidth: 1,
        pointRadius: 0,
        tension: 0.3,
        yAxisID: "y1",
      },
      {
        label: "Цена",
        data: parsedHistory.map((p) => ({ x: p.x, y: p.y })),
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

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    layout: isMobile ? { padding: { left: 0, right: 0 } } : undefined,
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
      y1: {
        position: "right",
        beginAtZero: true,
        grid: {
          drawOnChartArea: false,
          display: !isMobile,
        },
        ticks: {
          callback: (val: number) => (isMobile ? "" : `${val} шт.`),
          color: "#fff",
          font: { size: 11, weight: "500" },
          display: !isMobile,
        },
      },
    },
  }

  return (
    <div className="mt-4 w-full max-w-full sm:max-w-[640px] md:max-w-[768px] lg:max-w-[960px] xl:max-w-[1100px] 2xl:max-w-[1200px] mx-auto
      h-[240px] sm:h-[280px] md:h-[320px] lg:h-[320px] xl:h-[320px] 2xl:h-[320px]
      relative flex items-center rounded-[10px] border-2 border-[#8707ff] p-2 sm:p-4"
    >
      <Line data={data} options={options} />
    </div>
  )
}

export default PriceChart