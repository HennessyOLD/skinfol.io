"use client"

import React from "react"
import Image from "next/image"

interface Props {
  avatar: string
  nickname: string
  steamId: string
  steamFee: number
  csgoFee: number
  onFeeChange: (type: "steam" | "csgo", value: number) => void
}

export default function ProfilePanel({
  avatar,
  nickname,
  steamId,
  steamFee,
  csgoFee,
  onFeeChange,
}: Props) {
    const saveFee = async (type: "steam" | "csgo") => {
    const fee = type === "steam" ? steamFee : csgoFee

    if (!steamId) {
        alert("❌ Steam ID не найден.")
        return
    }

    try {
        const response = await fetch("https://api.skinfol.io/commissions/update", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            steamid: steamId,
            type,
            fee,
        }),
        })

        const data = await response.json()

        if (!response.ok) {
        console.error("Ошибка при сохранении:", data)
        alert("❌ Не удалось сохранить комиссию.")
        } else {
        alert("✅ Комиссия успешно сохранена.")
        }
    } catch (error) {
        console.error("Ошибка сети:", error)
        alert("❌ Сетевая ошибка при сохранении.")
    }
    }

    return (
    <div className="bg-[#8707ff]/10 rounded-2xl p-4 sm:p-6 border border-[#8707ff] shadow-lg text-white w-full max-w-4xl mx-auto space-y-6 sm:space-y-8">
        <div className="flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-6 w-full">
        {/* Аватар и данные */}
        <div className="flex items-center gap-4">
            <Image
            src={avatar}
            alt="Steam Avatar"
            width={64}
            height={64}
            className="rounded-full border-2 border-[#8707ff]"
            />
            <div>
            <div className="text-base sm:text-lg font-semibold">{nickname}</div>
            <div className="text-sm text-white/60 break-all">Steam ID: {steamId}</div>
            </div>
        </div>

        {/* Настройки комиссий */}
        <div className="w-full max-w-md">
            <h3 className="text-base sm:text-lg font-semibold text-white mb-3">Настройки комиссий</h3>

            <div className="space-y-4">
            {/* STEAM MARKET */}
            <div className="flex flex-col gap-1">
                <span className="text-sm text-white/70 pl-1">STEAM MARKET (%)</span>
                <div className="relative flex items-center rounded-[10px] border-2 border-[#8707ff] px-3 py-2">
                <input
                    type="number"
                    placeholder="STEAM MARKET (%)"
                    value={steamFee}
                    onChange={(e) => onFeeChange("steam", Math.max(0, parseFloat(e.target.value)))}
                    className="flex-grow bg-transparent text-white placeholder-gray-400 text-sm px-2 outline-none"
                    min={0}
                    step={0.1}
                />
                <button
                    onClick={() => saveFee("steam")}
                    className="text-[#8707ff] hover:text-white transition"
                    title="Сохранить"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-floppy" viewBox="0 0 16 16">
                    <path d="M11 2H9v3h2V2Z" />
                    <path d="M1 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V4.414a1 1 0 0 0-.293-.707l-2.414-2.414A1 1 0 0 0 13.586 1H1Zm1 2h1v2h8V2h2.586L15 4.414V14H1V2Z" />
                    <path d="M1 12h14v1H1v-1Z" />
                    </svg>
                </button>
                </div>
            </div>

            {/* MARKET CS:GO */}
            <div className="flex flex-col gap-1">
                <span className="text-sm text-white/70 pl-1">MARKET CS:GO (%)</span>
                <div className="relative flex items-center rounded-[10px] border-2 border-[#8707ff] px-3 py-2">
                <input
                    type="number"
                    placeholder="MARKET CS:GO (%)"
                    value={csgoFee}
                    onChange={(e) => onFeeChange("csgo", Math.max(0, parseFloat(e.target.value)))}
                    className="flex-grow bg-transparent text-white placeholder-gray-400 text-sm px-2 outline-none"
                    min={0}
                    step={0.1}
                />
                <button
                    onClick={() => saveFee("csgo")}
                    className="text-[#8707ff] hover:text-white transition"
                    title="Сохранить"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-floppy" viewBox="0 0 16 16">
                    <path d="M11 2H9v3h2V2Z" />
                    <path d="M1 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V4.414a1 1 0 0 0-.293-.707l-2.414-2.414A1 1 0 0 0 13.586 1H1Zm1 2h1v2h8V2h2.586L15 4.414V14H1V2Z" />
                    <path d="M1 12h14v1H1v-1Z" />
                    </svg>
                </button>
                </div>
            </div>
            </div>
        </div>
        </div>
    </div>
    )
}

