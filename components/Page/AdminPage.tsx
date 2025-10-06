// page.tsx или index.tsx в routes/portfolio/
"use client"

import React, { useState, useEffect } from "react"
import nextDynamic from "next/dynamic"

// 🔁 Динамические импорты
const Topbar = nextDynamic(() => import("@/components/TOPbars/Topbar"), { ssr: false })
const AdminChat = nextDynamic(() => import("@/components/admin/AdminChat"), { ssr: false })

export default function PortfolioWrapper() {
  const [user, setUser] = useState<any | null>(null)
  const [language, setLanguage] = useState("RU")
  const [currency, setCurrency] = useState("USD")

  useEffect(() => {
    const savedLang = localStorage.getItem("lang")
    const savedCur = localStorage.getItem("currency")
    if (savedLang) setLanguage(savedLang)
    if (savedCur) setCurrency(savedCur)
  }, [])

  const handleLogin = () => {
    setUser({ username: "SteamUser", avatar: "/steam-avatar.png" })
  }

  const handleLogout = () => {
    setUser(null)
  }

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Фон и градиент */}
      <div className="fixed inset-0 -z-10">
        <div className="w-full h-full bg-[url('/bg/dust2.jpg')] bg-cover bg-center bg-no-repeat" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1F002D]/75 to-black pointer-events-none" />
      </div>

      {/* Контент и реклама */}
      <div className="flex flex-col 2xl:flex-row justify-center gap-0 2xl:gap-6 px-2 pt-4">

        {/* Центральная часть */}
        <div className="flex flex-col min-h-screen bg-black/50 w-full -mt-4 px-2 sm:px-4 2xl:max-w-1250 2xl:mx-auto 3xl:max-w-1400 3xl:mx-auto">
            {/* Topbar с языком и валютой */}
            <div className="w-full">      
            <Topbar
              user={user}
              handleLogin={handleLogin}
              handleLogout={handleLogout}
              language={language}
              setLanguage={setLanguage}
              currency={currency}
              setCurrency={setCurrency}
            />
            </div>

            <main className="px-6 py-8">
              <h2 className="text-white text-xl font-semibold mb-4">ПАНЕЛЬ АДМИНИСТРАТОРА:</h2>
              <AdminChat />
            </main>
          </div>
      </div>
    </div>
  )
}
