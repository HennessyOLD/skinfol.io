"use client"

import React from "react"
import { List, LayoutGrid } from "lucide-react"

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

interface Props {
  itemsToShow: number
  sortBy: string
  viewMode: "grid" | "table"
  setItemsToShow: (val: number) => void
  setSortBy: (val: string) => void
  setViewMode: (val: "grid" | "table") => void
  t: (key: string) => string
}

const PopularSectionControls: React.FC<Props> = ({
  itemsToShow,
  sortBy,
  viewMode,
  setItemsToShow,
  setSortBy,
  setViewMode,
  t,
}) => {
  return (
      <div
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center 
                  gap-3 sm:gap-4 mb-4 border-b border-white/10 pb-2"
      >
        <h2 className="text-white text-lg font-semibold">{t("title")}</h2>

        {/* Контейнер для селектов и иконки */}
        <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center justify-between sm:justify-start gap-3 sm:gap-4">
          
          {/* Селекты */}
          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 sm:gap-4 w-full sm:w-auto">
            {/* Показывать */}
            <label className="flex items-center gap-2 text-white text-sm select-none">
              <span>{t("show")}</span>
              <select
                className="bg-[#1b1b2f] border border-[#8707ff] rounded px-2 py-1 text-white outline-none cursor-pointer"
                value={itemsToShow}
                onChange={(e) => {
                  const value = Number(e.target.value)
                  setItemsToShow(value)
                  localStorage.setItem("itemsToShow", value.toString())
                }}
              >
                {[40, 80, 120].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </label>

            {/* Сортировка */}
            <label className="flex items-center gap-2 text-white text-sm select-none">
              <span>{t("sort")}</span>
              <select
                className="bg-[#1b1b2f]/50 border border-[#8707ff] rounded px-2 py-1 text-white outline-none cursor-pointer"
                value={sortBy}
                onChange={(e) => {
                  const value = e.target.value as SortOption
                  setSortBy(value)
                  localStorage.setItem("sortBy", value)
                }}
              >
                <option value="popularity">{t("popular")}</option>
                <option value="price_desc">{t("price_desc")}</option>
                <option value="price_asc">{t("price_asc")}</option>
                <option value="avg_price_desc">{t("avg_price_desc")}</option>
                <option value="avg_price_asc">{t("avg_price_asc")}</option>
                <option value="date_new">{t("date_new")}</option>
                <option value="date_old">{t("date_old")}</option>
                <option value="alphabet_asc">{t("alphabet_asc")}</option>
                <option value="alphabet_desc">{t("alphabet_desc")}</option>
              </select>
            </label>
          </div>

          {/* Иконка */}
          <div className="flex justify-end sm:justify-start">
            <button
              onClick={() => setViewMode(viewMode === "grid" ? "table" : "grid")}
              className="text-[#8707ff] hover:opacity-80 transition"
              title={viewMode === "grid" ? t("toTable") : t("toGrid")}
            >
              {viewMode === "grid" ? (
                <List size={20} strokeWidth={2} />
              ) : (
                <LayoutGrid size={20} strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </div>  
  )
}

export default PopularSectionControls