"use client"

import React, { useEffect } from "react"
import ClientWrapper from "./ClientWrapper"
import "@/styles/globals.css"

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const loadYandexScripts = () => {
      // 👇 Объявляем yaContextCb до загрузки context.js
      if (!window.yaContextCb) {
        window.yaContextCb = []
      }

      window.yaContextCb.push(() => {
        // 👇 Настройка блоков (если нужны — можно удалить, если у тебя они в HTML)
      })

      // 👇 Загружаем context.js
      const ads = document.createElement("script")
      ads.src = "https://yandex.ru/ads/system/context.js"
      ads.async = true
      document.head.appendChild(ads)

      // 👇 Загружаем metrika
      const metrika = document.createElement("script")
      metrika.src = "https://mc.yandex.ru/metrika/tag.js"
      metrika.async = true
      document.head.appendChild(metrika)

      cleanup()
    }

    const cleanup = () => {
      window.removeEventListener("mousemove", loadYandexScripts)
      window.removeEventListener("scroll", loadYandexScripts)
      window.removeEventListener("touchstart", loadYandexScripts)
    }

    window.addEventListener("mousemove", loadYandexScripts, { once: true })
    window.addEventListener("scroll", loadYandexScripts, { once: true })
    window.addEventListener("touchstart", loadYandexScripts, { once: true })

    return cleanup
  }, [])

  return <ClientWrapper>{children}</ClientWrapper>
}

