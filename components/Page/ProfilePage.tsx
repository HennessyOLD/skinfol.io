"use client"

import React, { useEffect, useState } from "react"
import nextDynamic from "next/dynamic"

// 🔁 Динамические импорты
const Topbar = nextDynamic(() => import("@/components/TOPbars/Topbar"), { ssr: false })
const ProfilePanel = nextDynamic(() => import("@/components/profile/ProfilePanel"), { ssr: false })
const SidebarAds = nextDynamic(() => import("@/components/yandexAD/SidebarAds"), { ssr: false })
const YandexAd = nextDynamic(() => import("@/components/yandexAD/YandexAd"), { ssr: false })


const leftAdIds = [
  "R-A-16488341-1",
  "R-A-16488341-6",
  "R-A-16488341-3",
  "R-A-16488341-4",
  "R-A-16488341-5", 
]
const rightAdIds = [
  "R-A-16488341-16",
  "R-A-16488341-17",
  "R-A-16488341-18",
  "R-A-16488341-19",
  "R-A-16488341-21",
]

export default function ProfileWrapper() {
  const [user, setUser] = useState<any | null>(null)
  const [language, setLanguage] = useState("RU")
  const [currency, setCurrency] = useState("USD")
  const [steamFee, setSteamFee] = useState<number>(15)
  const [csgoFee, setCsgoFee] = useState<number>(5)

  useEffect(() => {
    if (typeof window === "undefined") return

    const savedUser = localStorage.getItem("user")
    const savedLang = localStorage.getItem("lang")
    const savedCur = localStorage.getItem("currency")
    const savedSteamFee = localStorage.getItem("steamFee")
    const savedCsgoFee = localStorage.getItem("csgoFee")

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem("user")
      }
    }

    if (savedLang) setLanguage(savedLang)
    if (savedCur) setCurrency(savedCur)
    if (savedSteamFee) setSteamFee(parseFloat(savedSteamFee))
    if (savedCsgoFee) setCsgoFee(parseFloat(savedCsgoFee))
  }, [])

  const handleLogin = () => {
    setUser({ username: "SteamUser", avatar: "/steam-avatar.png" })
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    window.location.reload()
  }

  const handleFeeChange = (type: "steam" | "csgo", value: number) => {
    if (type === "steam") {
      setSteamFee(value)
      localStorage.setItem("steamFee", value.toString())
    } else {
      setCsgoFee(value)
      localStorage.setItem("csgoFee", value.toString())
    }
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
        
        {/* Левая реклама */}
        <div className="hidden 2xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {leftAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>

        {/* Центральная часть */}
        <div className="flex flex-col min-h-screen bg-black/50 w-full -mt-4 px-2 sm:px-4 2xl:max-w-1250 2xl:mx-auto 3xl:max-w-1400 3xl:mx-auto">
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

          <main className="px-6 py-8 w-full">
            <h2 className="text-white text-xl font-semibold mb-6">ПРОФИЛЬ</h2>

            {user ? (
              <ProfilePanel
                avatar={user.avatar}
                nickname={user.username}
                steamId={user.steamid}
                steamFee={steamFee}
                csgoFee={csgoFee}
                onFeeChange={handleFeeChange}
              />
            ) : (
              <div className="text-white/70">Пожалуйста, авторизуйтесь через Steam</div>
            )}
          </main>
        </div>

        {/* Правая реклама */}
        <div className="hidden xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {rightAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>
      </div>
    </div>
  )
}
