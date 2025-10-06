"use client"

import { useEffect, useState, useMemo } from "react"

interface CaseItem {
  hash_name: string
  name: string
  image: string
}

interface ContainersBlockProps {
  caseIds?: string[] // это market_hash_name кейсов
  language?: string // "en" | "ru"
}

export const ContainersBlock: React.FC<ContainersBlockProps> = ({
  caseIds = [],
  language = "ru",
}) => {
  const [cases, setCases] = useState<CaseItem[]>([])

  useEffect(() => {
    if (!caseIds.length) return

    const fetchCases = async () => {
      const params = new URLSearchParams()
      caseIds.forEach((hashName) => params.append("case_list", hashName))
      params.set("language", language.toLowerCase())

      try {
        const res = await fetch(`https://api.skinfol.io/containers-info?${params.toString()}`)
        const data = await res.json()
        setCases(data)
      } catch (err) {
        console.error("Ошибка загрузки кейсов:", err)
      }
    }

    fetchCases()
  }, [caseIds, language])

  const { souvenirs, regular } = useMemo(() => {
    const souvenirs: CaseItem[] = []
    const regular: CaseItem[] = []

    for (const item of cases) {
      if (item.name.toLowerCase().includes("сувенирный набор")) {
        souvenirs.push(item)
      } else {
        regular.push(item)
      }
    }

    return { souvenirs, regular }
  }, [cases])

  const souvenirYearsRange = useMemo(() => {
    const years = souvenirs
      .map((i) => {
        const match = i.name.match(/\b(20\d{2})\b/)
        return match ? Number(match[1]) : null
      })
      .filter(Boolean) as number[]

    if (!years.length) return null
    const min = Math.min(...years)
    const max = Math.max(...years)
    return `${min} – ${max}`
  }, [souvenirs])

  // ❗ теперь только после useMemo
  if (!cases.length) return null

  return (
    <div className="mt-6">
      <h2 className="text-white text-lg font-semibold flex items-center gap-2 mb-3">
        Containers
      </h2>

      <div className="flex flex-wrap gap-6">
        {/* 🎁 Сувенирные наборы — единым блоком */}
        {souvenirs.length > 0 && (
          <div className="flex flex-col items-center">
            <img
              src="/items/SouvenirPackages.webp" // 🔁 своя универсальная картинка
              alt="Сувенирные наборы"
              className="w-24 h-24 object-contain"
            />
            <span className="text-white text-sm mt-2 text-center">
              Сувенирные наборы {souvenirYearsRange}
            </span>
          </div>
        )}

        {/* 📦 Остальные контейнеры */}
        {regular.map((caseItem) => (
          <div key={caseItem.hash_name} className="flex flex-col items-center">
            <img
              src={caseItem.image}
              alt={caseItem.name}
              className="w-24 h-24 object-contain"
            />
            <span className="text-white text-sm mt-2 text-center">
              {caseItem.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
