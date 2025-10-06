"use client"

import React from "react"

interface SummaryBlockProps {
  type?: string
  rarity?: string
  weapon?: string
  collection?: string
  popularity?: number
}

export const SummaryBlock: React.FC<SummaryBlockProps> = ({
  type,
  rarity,
  weapon,
  collection,
  popularity,
}) => {
  const summaryData = [
    { label: "Type", value: type },
    { label: "Weapon", value: weapon },
    { label: "Rarity", value: rarity },
    { label: "Collection", value: collection },
    { label: "Popularity", value: popularity !== undefined ? `${popularity}%` : undefined },
  ]

  return (
    <div className="bg-[#1e293b]/10 border border-white/10 rounded-xl p-4 w-full max-w-sm shadow-lg text-sm text-white/90">
      <h2 className="text-lg font-semibold mb-3 text-white">
        Summary <span className="text-white/30" title="Общая информация о предмете">ⓘ</span>
      </h2>
      <div className="flex flex-col gap-2">
        {summaryData.map(
          (item, i) =>
            item.value && (
              <div key={i} className="flex justify-between">
                <span className="text-white/50">{item.label}</span>
                <span className="text-white text-right">{item.value}</span>
              </div>
            )
        )}
      </div>
    </div>
  )
}
