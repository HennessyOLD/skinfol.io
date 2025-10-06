"use client"

import React from "react"

interface Props {
  minFloat?: number
  maxFloat?: number
}

const floatZones = [
  { label: "FN", from: 0.00, to: 0.07 },
  { label: "MW", from: 0.07, to: 0.15 },
  { label: "FT", from: 0.15, to: 0.38 },
  { label: "WW", from: 0.38, to: 0.45 },
  { label: "BS", from: 0.45, to: 1.00 },
]

export const WearRange: React.FC<Props> = ({ minFloat = 0, maxFloat = 1 }) => {
  const getLeft = (value: number) => `${(value / 1) * 100}%`

  return (
    <div className="w-full max-w-xl text-white space-y-2">
      {/* Заголовок */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Wear Range</h2>
      </div>

      {/* Полоса с флотом */}
      <div className="relative w-full h-1.5 rounded bg-[#1e263a] overflow-hidden">
        <div
          className="absolute top-0 bottom-0 bg-green-400"
          style={{
            left: getLeft(minFloat),
            width: `calc(${getLeft(maxFloat)} - ${getLeft(minFloat)})`
          }}
        />
        {/* Треугольники */}
        <div
          className="absolute -top-2 text-xs text-green-400"
          style={{ left: `calc(${getLeft(minFloat)} - 6px)` }}
        >
          ▼
        </div>
        <div
          className="absolute -top-2 text-xs text-red-400"
          style={{ left: `calc(${getLeft(maxFloat)} - 6px)` }}
        >
          ▼
        </div>
      </div>

      {/* Метки зон */}
      <div className="grid grid-cols-5 mt-2 rounded overflow-hidden border border-white/10 text-sm text-center">
        {floatZones.map((zone) => (
          <div key={zone.label} className="bg-[#1a1f2e] py-1 border-r border-white/5 last:border-r-0">
            {zone.label}
          </div>
        ))}
      </div>

      {/* Значения */}
      <div className="flex justify-between text-xs font-mono text-white/70">
        <span>{minFloat.toFixed(2)}</span>
        <span>{maxFloat.toFixed(2)}</span>
      </div>
    </div>
  )
}
