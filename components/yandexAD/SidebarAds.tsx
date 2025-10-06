"use client"

import { useEffect, useState } from "react"
import YandexAd from "./YandexAd"

interface Props {
  position: "left" | "right"
  blocks: string[]
}

export default function SidebarAds({ position, blocks }: Props) {
  const [visibleCount, setVisibleCount] = useState(0)
  const [delayedBlocks, setDelayedBlocks] = useState<string[]>([])

  useEffect(() => {
    if (typeof window === "undefined") return

    const calcVisibleAds = () => {
      const containerHeight = window.innerHeight
      const topPadding = 90
      const adMinHeight = 240
      const gap = 16

      const availableHeight = containerHeight - topPadding
      const count = Math.floor(availableHeight / (adMinHeight + gap))
      setVisibleCount(Math.max(1, count))
    }

    // Вызываем сразу
    requestAnimationFrame(calcVisibleAds)
    window.addEventListener("resize", calcVisibleAds)
    return () => window.removeEventListener("resize", calcVisibleAds)
  }, [])

  useEffect(() => {
    if (visibleCount === 0) return

    // Постепенное отображение (1 блок раз в 300мс)
    let index = 1
    const max = Math.min(visibleCount, blocks.length)
    const shown: string[] = []

    const interval = setInterval(() => {
      if (index >= max) {
        clearInterval(interval)
        return
      }

      shown.push(blocks[index])
      setDelayedBlocks([...shown])
      index++
    }, 300)

    // Сброс при unmount
    return () => clearInterval(interval)
  }, [visibleCount, blocks])

  return (
    <div className="hidden xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
      {/* Sticky верхний блок */}
      {blocks[0] && (
        <div className="sticky top-4 z-10 bg-black/20 rounded-md overflow-hidden">
          <YandexAd blockId={blocks[0]} />
        </div>
      )}

      {/* Остальные блоки — отложенная отрисовка */}
      <div className="flex flex-col gap-4 pt-2">
        {delayedBlocks.map((blockId) => (
          <div key={blockId} className="bg-black/10 rounded-md overflow-hidden">
            <YandexAd blockId={blockId} />
          </div>
        ))}
      </div>
    </div>
  )
}