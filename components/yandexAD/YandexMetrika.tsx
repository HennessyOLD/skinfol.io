"use client"

import { useEffect } from "react"

declare global {
  interface Window {
    ym?: (...args: any[]) => void
  }
}

export default function YandexMetrika() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return

    const timeout = setTimeout(() => {
      const script = document.createElement("script")
      script.src = "https://mc.yandex.ru/metrika/tag.js"
      script.async = true
      document.head.appendChild(script)

      script.onload = () => {
        if (window.ym) {
          try {
            window.ym(12345678, "init", {
              clickmap: true,
              trackLinks: true,
              accurateTrackBounce: true,
              webvisor: false, // 🔇 отключаем тормозящий webvisor
            })
          } catch (err) {
            console.warn("Метрика не инициализирована:", err)
          }
        }
      }
    }, 3000) // ⏱ запускаем через 3 секунды после загрузки страницы

    return () => clearTimeout(timeout)
  }, [])

  return null
}
