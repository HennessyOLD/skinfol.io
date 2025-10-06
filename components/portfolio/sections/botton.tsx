"use client"

import { Plus } from "lucide-react"
import React from "react"

interface FancyAddButtonProps {
  onAdd: () => void
}

export const Button: React.FC<FancyAddButtonProps> = ({ onAdd }) => {
  return (
    <button
      onClick={onAdd}
      className="relative bg-gradient-to-r bg-[#a239ea]/50 text-white font-semibold text-[16px] px-4 py-[0.35em] pl-5 h-[2.8em]
        rounded-[0.9em] flex items-center overflow-hidden cursor-pointer
        shadow-[inset_0_0_1.6em_-0.6em_rgba(123,82,185,0.6)] group transition-all"
    >
      <span className="mr-10">Добавить предмет</span>
      <div
        className="absolute right-[0.3em] bg-[#a239ea] h-[2.2em] w-[2.2em] rounded-[0.7em]
        flex items-center justify-center transition-all duration-300
        group-hover:w-[calc(100%-0.6em)]
        shadow-[0.1em_0.1em_0.6em_0.2em_rgba(123,82,185,0.4)] active:scale-95"
      >
        <Plus
          size={20}
          className="w-[1.1em] transition-transform duration-300 text-[#ffffff] group-hover:translate-x-[0.1em]"
        />
      </div>
    </button>
  )
}