"use client"

import React, { useState, useEffect } from "react"
import { Search } from "lucide-react"
import FilterModal from "@/components/TOPbars/searchTopbar/FilterModal"

type TopbarFilters = {
  search: string
  minPrice: string
  maxPrice: string
  rarity: string
  collection: string
  type: string
  wear: string
  weapon: string
}

interface SearchWithFilterProps {
  onFiltersApply: (filters: TopbarFilters) => void
}

const LOCAL_STORAGE_KEY = "topbarFilters"

export default function SearchWithFilter({ onFiltersApply }: SearchWithFilterProps) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [appliedFilters, setAppliedFilters] = useState<TopbarFilters | null>(null)

  // Загрузка фильтров из localStorage при первом рендере
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (saved) {
      const parsed: TopbarFilters = JSON.parse(saved)
      setAppliedFilters(parsed)
      onFiltersApply(parsed) // ✅ сразу применяем к родителю
    }
  }, [])

  const handleApply = (filters: TopbarFilters) => {
    setAppliedFilters(filters)
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filters)) // ✅ сохранить в localStorage
    onFiltersApply(filters)
    setFilterOpen(false)
  }

  return (
    <div className="relative w-full max-w-full sm:max-w-xs md:max-w-sm flex items-center rounded-[10px] border-2 border-[#8707ff] px-2 sm:px-3 py-2 min-h-[48px] gap-2">
      {/* Иконка поиска */}
      <div className="flex-shrink-0 text-[#8707ff]">
        <Search size={20} className="sm:w-5 sm:h-5" />
      </div>

      {/* Инпут */}
      <input
        type="text"
        placeholder="Поиск предмета..."
        className="flex-grow bg-transparent text-white placeholder-gray-400 text-sm sm:text-base px-3 py-2 outline-none"
        value={appliedFilters?.search ?? ""}
        readOnly // можно убрать позже
      />

      {/* Кнопка фильтра */}
      <button
        type="button"
        onClick={() => setFilterOpen(!filterOpen)}
        aria-label="Toggle filter"
        className="flex-shrink-0 p-2 sm:p-3 text-[#8707ff] hover:text-[#aa82ff] transition rounded-lg"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L15 14.414V19a1 1 0 01-1.447.894l-4-2A1 1 0 019 17v-2.586L3.293 6.707A1 1 0 013 6V4z"
          />
        </svg>
      </button>

      {/* Модалка фильтра */}
      <FilterModal
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={handleApply}
        defaultFilters={appliedFilters ?? undefined}
      />
    </div>
  )
}