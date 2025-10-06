"use client"

import { useEffect } from "react"

declare global {
  interface Window {
    Ya?: {
      Context?: {
        AdvManager?: {
          render: (options: {
            blockId: string
            renderTo: string
            onError?: (error: any) => void
          }) => void
        }
      }
    }
  }
}

interface YandexAdProps {
  blockId: string
  width?: number | string
  height?: number | string
  className?: string
}

const YandexAd: React.FC<YandexAdProps> = ({
  blockId,
  width = 240,
  height = "auto",
  className = "",
}) => {
  useEffect(() => {
    if (typeof window === "undefined") return

    let rendered = false
    let timeoutId: NodeJS.Timeout

    const tryRender = () => {
      if (rendered) return

      const adv = window.Ya?.Context?.AdvManager
      if (adv) {
        try {
          adv.render({
            blockId,
            renderTo: blockId,
            onError: (err) =>
              console.warn(`[YandexAd] Ошибка блока "${blockId}":`, err),
          })
          rendered = true
        } catch (e) {
          console.warn(`[YandexAd] Ошибка рендера блока "${blockId}":`, e)
        }
      }
    }

    // первая попытка
    tryRender()

    // резервная попытка через 1 секунду
    timeoutId = setTimeout(tryRender, 1000)

    return () => clearTimeout(timeoutId)
  }, [blockId])

  return (
    <div
      id={blockId}
      className={`overflow-hidden ${className}`}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
      }}
    />
  )
}

export default YandexAd
