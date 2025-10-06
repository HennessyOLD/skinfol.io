"use client"

import React from "react"

interface MarketSwitcherProps {
  selected: "STEAM MARKET" | "MARKET CS:GO"
  onChange: (value: "STEAM MARKET" | "MARKET CS:GO") => void
}

const MarketSwitcher: React.FC<MarketSwitcherProps> = ({ selected, onChange }) => {
  return (
    <div
      className="relative flex flex-col sm:flex-row bg-[#8707ff]/10 rounded-full
                p-1 gap-2 sm:gap-4 shadow-inner shadow-black/30 w-full sm:w-fit"
    >
      {/* STEAM MARKET */}
      <input
        type="radio"
        id="steam"
        name="market"
        checked={selected === "STEAM MARKET"}
        onChange={() => onChange("STEAM MARKET")}
        className="hidden"
      />
      <span className="relative w-full sm:w-auto text-center text-sm">
        <label
          htmlFor="steam"
          className={`block px-4 py-1 rounded-full font-semibold cursor-pointer transition-colors z-10
            ${selected === "STEAM MARKET" ? "text-white" : "text-[#ddd] hover:text-[#8707ff]"}`}
        >
          STEAM MARKET
        </label>
        {selected === "STEAM MARKET" && (
          <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 h-[2px] w-10 rounded bg-[#8707ff]" />
        )}
      </span>

      {/* MARKET CS:GO */}
      <input
        type="radio"
        id="csgo"
        name="market"
        checked={selected === "MARKET CS:GO"}
        onChange={() => onChange("MARKET CS:GO")}
        className="hidden"
      />
      <span className="relative w-full sm:w-auto text-center text-sm">
        <label
          htmlFor="csgo"
          className={`block px-4 py-1 rounded-full font-semibold cursor-pointer transition-colors z-10
            ${selected === "MARKET CS:GO" ? "text-white" : "text-[#ddd] hover:text-[#8707ff]"}`}
        >
          MARKET CS:GO
        </label>
        {selected === "MARKET CS:GO" && (
          <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 h-[2px] w-10 rounded bg-[#8707ff]" />
        )}
      </span>
    </div>
  )
}

export default MarketSwitcher
