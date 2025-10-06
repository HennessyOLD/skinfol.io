"use client"

import React, { useState } from "react"
import {
  rarities,
  collections,
  types,
  wears,
  weapons,
} from "@/components/TOPbars/searchTopbar/constants/filters"

export type TopbarFilters = {
  search: string
  minPrice: string
  maxPrice: string
  rarity: string
  collection: string
  type: string
  wear: string
  weapon: string
}

export interface FilterModalProps {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: TopbarFilters) => void
  defaultFilters?: TopbarFilters // 👈 добавили сюда
}

export default function FilterModal({ isOpen, onClose, onApply, defaultFilters }: FilterModalProps) {
  const [search, setSearch] = useState("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [rarity, setRarity] = useState("")
  const [collection, setCollection] = useState("")
  const [type, setType] = useState("")
  const [wear, setWear] = useState("")
  const [weapon, setWeapon] = useState("")
  const [sortBy, setSortBy] = useState("")
  const [appliedFilters, setAppliedFilters] = useState(null)
  const [filters, setFilters] = useState<TopbarFilters>(
    defaultFilters ?? {
      search: "",
      minPrice: "",
      maxPrice: "",
      rarity: "",
      collection: "",
      type: "",
      wear: "",
      weapon: "",
    }
  )
  
  if (!isOpen) return null

  const handleSubmit = () => {
    onApply({
      search,
      minPrice,
      maxPrice,
      rarity,
      collection,
      type,
      wear,
      weapon,
    })
    onClose()
  }

  const handleReset = () => {
    setSearch("")
    setMinPrice("")
    setMaxPrice("")
    setRarity("")
    setCollection("")
    setType("")
    setWear("")
    setWeapon("")
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-start pt-20 z-50">
      <div className="bg-[#12151c] rounded-lg  w-[600px] max-w-full p-6 relative">
        {/* Заголовок и закрытие */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white text-lg font-semibold">Расширенный поиск</h2>
          <button
            className="text-white text-xl font-bold"
            onClick={onClose}
            aria-label="Закрыть окно"
          >
            &times;
          </button>
        </div>

        {/* Фильтры */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
          {/* Поиск по названию */}
          <input
            type="text"
            placeholder="Поиск предмета..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
          />

            <input
              type="number"
              placeholder="Мин. цена"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            />
            <input
              type="number"
              placeholder="Макс. цена"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            />
            <select
              value={rarity}
              onChange={e => setRarity(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            >
              <option value="">Редкость</option>
              {rarities.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select
              value={collection}
              onChange={e => setCollection(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            >
              <option value="">Коллекция</option>
              {collections.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            >
              <option value="">Тип</option>
              {types.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select
              value={wear}
              onChange={e => setWear(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            >
              <option value="">Внешний вид</option>
              {wears.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>

            <select
              value={weapon}
              onChange={e => setWeapon(e.target.value)}
              className="rounded-md bg-[#1b1b2f] border border-white/20 px-3 py-2 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#8707ff]"
            >
              <option value="">Оружие</option>
              {weapons.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>

          {/* Кнопки */}
          <div className="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              className="px-4 py-2 bg-gray-700 rounded text-white hover:bg-gray-600 transition"
              onClick={handleReset}
            >
              Сброс
            </button>
            <button
              type="button"
              className="px-4 py-2 bg-[#8707ff] rounded text-black font-semibold hover:bg-[#00ccb3] transition"
              onClick={handleSubmit}
            >
              Отправить
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
