"use client"

import React, { useRef, useState } from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Home, User, FileText, ChevronDown, LogOut, LogIn, Menu } from "lucide-react"
import dynamic from "next/dynamic"
import SearchWithFilter from "@/components/TOPbars/searchTopbar/SearchWithFilter"
import { useRole } from "@/context/RoleContext"; 

interface TopbarFilters {
  search: string
  minPrice: string
  maxPrice: string
  rarity: string
  collection: string
  type: string
  wear: string
  weapon: string
}

const AnimatePresence = dynamic(
  () => import("framer-motion").then((mod) => mod.AnimatePresence),
  { ssr: false }
)

const dropdownVariants = {
  hidden: { opacity: 0, height: 0, transition: { duration: 0.25 } },
  visible: { opacity: 1, height: "auto", transition: { duration: 0.25 } },
}

const currencies = ["RUB", "USD"]
const languages = ["RU", "EN"]

const languageCountryCodes: Record<string, string> = {
  RU: "ru",
  EN: "gb",
}

const currencySymbols: Record<string, string> = {
  RUB: "₽",
  USD: "$",
}

function FlagIcon({ lang }: { lang: string }) {
  const code = languageCountryCodes[lang] || "us"
  return (
    <img
      src={`https://flagcdn.com/w20/${code}.png`}
      alt=""
      role="presentation"
      className="inline-block w-5 h-auto rounded-sm mr-2 select-none"
      draggable={false}
      loading="lazy"
    />
  )
}

interface TopbarProps {
  user: any
  handleLogin: () => void
  handleLogout: () => void
  language: string
  setLanguage: (lang: string) => void
  currency: string
  setCurrency: (cur: string) => void
  onFiltersApply?: (filters: TopbarFilters) => void
}

export default function Topbar({
  user,
  handleLogin,
  handleLogout,
  language,
  setLanguage,
  onFiltersApply,
  currency,
  setCurrency,
}: TopbarProps) {
  const [localUser, setLocalUser] = useState<null | { steamid: string; username: string; avatar: string }>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const router = useRouter()
  const { role } = useRole(); // Получаем роль из контекста
  const userRole = 'admin'; // Здесь 'admin' или 'user', в зависимости от роли
  const [searchFilters, setSearchFilters] = useState<TopbarFilters | null>(null)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [laptopMenuOpen, setLaptopMenuOpen] = useState(false)

  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const toggleMobileMenu = () => {
    setMobileMenuOpen(prev => !prev)
  }

  const toggleLaptopMenu = () => {
    setLaptopMenuOpen(prev => !prev)
  }

  const handleAdminClick = () => {
    // Логика для перехода в админку
    window.location.href = "https://skinfol.io/account/admin"; // Переход по ссылке
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    if (savedUser) {
      setLocalUser(JSON.parse(savedUser))
    }
  }, [])

  const handleLogoutClick = () => {
    localStorage.removeItem("user")
    setLocalUser(null)
    setDropdownOpen(false)
    handleLogout()
  }

  const [accountOpen, setAccountOpen] = useState(false)
  const [otherOpen, setOtherOpen] = useState(false)
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)

  const handleSteamLogin = () => {
    const returnTo = `https://api.skinfol.io/auth/steam/callback` // полный путь
    const realm = `https://api.skinfol.io`

    const redirect = `https://steamcommunity.com/openid/login` +
      `?openid.ns=http://specs.openid.net/auth/2.0` +
      `&openid.mode=checkid_setup` +
      `&openid.return_to=${encodeURIComponent(returnTo)}` +
      `&openid.realm=${encodeURIComponent(realm)}` +
      `&openid.identity=http://specs.openid.net/auth/2.0/identifier_select` +
      `&openid.claimed_id=http://specs.openid.net/auth/2.0/identifier_select`

    window.location.href = redirect
  }

  useEffect(() => {
    const savedLang = localStorage.getItem("lang")
    const savedCurrency = localStorage.getItem("currency")

    if (savedLang && languages.includes(savedLang)) {
      setLanguage(savedLang)
    }
    if (savedCurrency && currencies.includes(savedCurrency)) {
      setCurrency(savedCurrency)
    }
  }, [])

  const handleChangeLanguage = (lang: string) => {
    setLanguage(lang)
    localStorage.setItem("lang", lang)
    setLanguageOpen(false)
  }

  const handleChangeCurrency = (cur: string) => {
    setCurrency(cur)
    localStorage.setItem("currency", cur)
    setCurrencyOpen(false)
  }

  const handleAccountClick = () => {
    setAccountOpen(!accountOpen)
    setOtherOpen(false)
    setLanguageOpen(false)
    setCurrencyOpen(false)
  }

  const handleOtherClick = () => {
    setOtherOpen(!otherOpen)
    setAccountOpen(false)
    setLanguageOpen(false)
    setCurrencyOpen(false)  
  }  

  // Закрываем селектор валюты и открываем селектор языка
  const handleCurrencyClick = () => {
    setCurrencyOpen(!currencyOpen)
    setLanguageOpen(false)
    setAccountOpen(false)
    setOtherOpen(false)
  }

  // Закрываем селектор языка и открываем селектор валюты
  const handleLanguageClick = () => {
    setLanguageOpen(!languageOpen)
    setCurrencyOpen(false) 
    setAccountOpen(false)
    setOtherOpen(false)    
  }
  
  const translations = {
    RU: {
      popular: "ПОПУЛЯРНОЕ",
      account: "АККАУНТ",
      other: "ДРУГОЕ",
      faq: "FAQ",
      support: "Поддержка",
      login: "Войти",
      profile: "Профиль",
      portfolio: "Портфолио",
      inventory: "Инвентарь",
    },
    EN: {
      popular: "POPULAR",
      account: "ACCOUNT",
      other: "OTHER",
      faq: "FAQ",
      support: "Support",      
      login: "Login",
      profile: "Profile",
      portfolio: "Portfolio",
      inventory: "Inventory",
    },
  }
  const t = translations[language] || translations["RU"]

  return (
    <header className="w-full bg-transparent px-4 xl:px-6 py-3 text-white select-none relative z-20">
      <div className="w-full max-w-[1600px] mx-auto flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3 xl:gap-6">

        <div className="flex items-center gap-6 flex-shrink-0">  
          {/* Логотип */}
          <div className="flex-shrink-0">
            <img
              src="/logo/logo_white.webp"
              alt="Skinfolio Logo"
              width={120}
              height={32}
              fetchPriority="high" // 👈 camelCase
              className="h-8 w-auto"
            />
          </div>

          {/* Меню с кнопками */}
          <nav className="hidden xl:flex items-center space-x-4 xl:space-x-6 text-sm font-semibold flex-shrink-0">
            <a
              href="https://skinfol.io/"
              className="flex items-center space-x-1 text-white hover:text-[#8707ff] transition-transform hover:scale-105"
            >
              <Home size={18} />
              <span>{translations[language].popular}</span>
            </a>

            <div className="relative">
              <button
                onClick={handleAccountClick}
                className="flex items-center space-x-1 text-white hover:text-[#8707ff] transition-transform hover:scale-105 focus:outline-none"
                aria-expanded={accountOpen}
              >
                <User size={18} />
                <span>{translations[language].account}</span>
                <svg
                  className={`w-3 h-3 transition-transform duration-300 ${accountOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {accountOpen && (
                <div className="absolute top-full right-0 mt-1 w-48 bg-[#1b1b2f] rounded-md py-2 z-50 overflow-hidden">
                  <button className="w-full text-left px-4 py-2 text-white hover:bg-[#8707ff]/20 transition">
                    <a href="/account/profile">{translations[language].profile ?? "Профиль"}</a>
                  </button>
                  <button className="w-full text-left px-4 py-2 text-white hover:bg-[#8707ff]/20 transition">
                    <a href="/account/portfolio">{translations[language].portfolio ?? "Портфолио"}</a>
                  </button>
                  <button className="w-full text-left px-4 py-2 text-white hover:bg-[#8707ff]/20 transition">
                    <a href="/account/inventory">{translations[language].inventory ?? "Инвентарь"}</a>
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={handleOtherClick}
                className="flex items-center space-x-1 text-white hover:text-[#8707ff] transition-transform hover:scale-105 focus:outline-none"
                aria-expanded={otherOpen}
              >
                <FileText size={18} />
                <span>{translations[language].other}</span>
                <svg
                  className={`w-3 h-3 transition-transform duration-300 ${otherOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {otherOpen && (
                <div className="absolute top-full right-0 mt-1 w-52 bg-[#1b1b2f] rounded-md py-2 z-50 overflow-hidden">
                  <div className="px-4 py-2 text-white hover:bg-[#8707ff]/20 cursor-pointer">
                    <a href="/other/faq">{translations[language].faq}</a>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Гамбургер — отдельно, справа на мобилках */}
        <div className="xl:hidden ml-auto">
          <button
            onClick={toggleMobileMenu}
            className="p-2 text-white border border-white/20 rounded-md hover:bg-white/10"
          >
            <Menu size={24} />
          </button>
        </div>          

        <div className="w-full hidden xl:flex">
          {/* Поиск */}
          <div className="w-full max-w-[500px]">
            <SearchWithFilter
              onFiltersApply={(filters) => {
                setSearchFilters(filters)
                onFiltersApply?.(filters) // ✅ передаём выше
              }}
            />
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2 flex-shrink-0">
        {/* Селекторы валюты и языка + кнопка Войти */}
        <div className="hidden xl:flex items-center space-x-2 xl:space-x-3 flex-shrink-0 w-full xl:w-max justify-end">
          {/* Селектор валюты */}
          <div className="flex items-center rounded-[10px] border-2 border-[#8707ff] px-3 py-2 text-[#fff] cursor-pointer select-none w-max">
            <button
              onClick={handleCurrencyClick}
              aria-expanded={currencyOpen}
              aria-haspopup="listbox"
              className="flex items-center space-x-2 outline-none"
            >
              <span className="font-bold">{currencySymbols[currency]}</span>
              <span>{currency}</span>
              <svg
                className={`w-3 h-3 transition-transform duration-300 ${currencyOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="#fff"
                viewBox="0 0 24 24"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {currencyOpen && (
              <div
                className="absolute top-full mt-1 w-28 bg-[#1b1b2f] rounded-md py-1 z-50 overflow-hidden"
                role="listbox"
              >
                {currencies.map((cur) => (
                  <div
                    key={cur}
                    onClick={() => {
                      setCurrency(cur)
                      setCurrencyOpen(false)
                      localStorage.setItem("currency", cur)
                    }}
                    className="flex items-center px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                    role="option"
                    aria-selected={currency === cur}
                  >
                    <span className="mr-2 font-bold text-[#8707ff]">{currencySymbols[cur]}</span>
                    <span>{cur}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Селектор языка */}
          <div className="flex items-center rounded-[10px] border-2 border-[#8707ff] px-3 py-2 text-[#fff] cursor-pointer select-none w-max">
            <button
              onClick={handleLanguageClick}
              aria-expanded={languageOpen}
              aria-haspopup="listbox"
              className="flex items-center space-x-2 outline-none"
            >
              <FlagIcon lang={language} />
              <span>{language}</span>
              <svg
                className={`w-3 h-3 transition-transform duration-300 ${languageOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="#fff"
                viewBox="0 0 24 24"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {languageOpen && (
              <div
                className="absolute top-full mt-1 w-28 bg-[#1b1b2f] rounded-md py-1 z-50 overflow-hidden"
                role="listbox"
              >
                {languages.map((lang) => (
                  <div
                    key={lang}
                    onClick={() => handleChangeLanguage(lang)}
                    className="flex items-center justify-between px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                    role="option"
                    aria-selected={language === lang}
                  >
                    <div className="flex items-center space-x-2">
                      <FlagIcon lang={lang} />
                      <span>{lang}</span>
                    </div>
                    {lang === language && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 text-[#8707ff]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>  

        {/* Войти / Профиль */}
        <div className="hidden xl:block relative" ref={dropdownRef}>
          {localUser ? (
            <>
              {/* Кнопка профиля */}
              <div
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-[#8707ff]/10 rounded-xl text-white cursor-pointer hover:bg-[#8707ff]/20 transition duration-200"
              >
                <img
                  src={localUser.avatar}
                  alt="avatar"
                  className="w-7 h-7 rounded-full border border-[#8707ff]/30 shadow-sm"
                />
                <span className="text-sm font-medium text-white">{localUser.username}</span>
                <ChevronDown size={16} className="text-[#ffffff]" />
              </div>

              {/* Выпадающее меню (только десктоп) */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-[#1b1b2f] rounded-md shadow-lg py-2 z-50 border border-white/10">
                  <button
                    onClick={handleLogoutClick}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-white text-sm hover:bg-[#8707ff]/10 transition"
                  >
                    <LogOut size={16} className="text-[#ffffff]" />
                    <span>Выйти</span>
                  </button>
                  {role === 'admin' && (
                    <button
                      onClick={handleAdminClick}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-white text-sm hover:bg-[#8707ff]/10 transition"
                    >
                      <span>Администрация</span>
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <button
              onClick={handleSteamLogin}
              className="flex items-center gap-2 px-4 py-2 bg-[#8707ff]/10 hover:bg-[#aa82ff] text-white font-semibold rounded-xl transition transform hover:scale-105"
            >
              <LogIn size={16} className="text-[#ffffff]" />
              <span>Войти</span>
            </button>
          )}

          {/* Выпадающее меню */}
          {mobileMenuOpen && (
            <div className="xl:hidden w-full mt-2 bg-[#1b1b2f] rounded-md px-4 py-4 flex flex-col gap-3">
              <button
                onClick={handleLogoutClick}
                className="w-full flex items-center gap-2 px-4 py-2 text-white text-sm hover:bg-[#8707ff]/10 transition rounded-xl"
              >
                <LogOut size={16} className="text-[#ffffff]" />
                <span>Выйти</span>
              </button>
              {role === 'admin' && (
                <button
                  onClick={handleAdminClick}
                  className="w-full flex items-center gap-2 px-4 py-2 text-white text-sm hover:bg-[#8707ff]/10 transition rounded-xl"
                >
                  <span>Администрация</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>    
    </div>

    {/* Мобильное раскрывающееся меню */}
    {laptopMenuOpen && (
      <div className="xl:hidden w-full mt-2 bg-[#1b1b2f] rounded-md px-4 py-4 flex flex-col gap-3">
        {/* Валюта и язык */}
        <div className="flex flex-col gap-2 mt-3">
          {/* Валюта */}
          <div>
            <button
              onClick={handleCurrencyClick}
              className="w-full flex items-center justify-between gap-2 border border-[#8707ff] px-3 py-2 rounded text-white text-sm"
            >
              <span className="font-bold">{currencySymbols[currency]}</span>
              <span>{currency}</span>
            </button>

            {currencyOpen && (
              <div className="mt-2 w-full bg-[#1b1b2f] rounded-md py-2 px-3 z-50">
                {currencies.map((cur) => (
                  <div
                    key={cur}
                    onClick={() => {
                      setCurrency(cur)
                      setCurrencyOpen(false)
                      localStorage.setItem("currency", cur)
                    }}
                    className="flex items-center px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                    role="option"
                    aria-selected={currency === cur}
                  >
                    <span className="mr-2 font-bold text-[#8707ff]">{currencySymbols[cur]}</span>
                    <span>{cur}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Язык */}
          <div>
            <button
              onClick={handleLanguageClick}
              className="w-full flex items-center justify-between gap-2 border border-[#8707ff] px-3 py-2 rounded text-white text-sm"
            >
              <FlagIcon lang={language} />
              <span>{language}</span>
            </button>

            {languageOpen && (
              <div className="mt-2 w-full bg-[#1b1b2f] rounded-md py-2 px-3 z-50">
                {languages.map((lang) => (
                  <div
                    key={lang}
                    onClick={() => handleChangeLanguage(lang)}
                    className="flex items-center justify-between px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                  >
                    <div className="flex items-center space-x-2">
                      <FlagIcon lang={lang} />
                      <span>{lang}</span>
                    </div>
                    {lang === language && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 text-[#8707ff]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Войти / профиль */}
        <div className="mt-3">
          {localUser ? (
            <div className="flex items-center gap-2 text-white">
              <img
                src={localUser.avatar}
                alt="avatar"
                className="w-7 h-7 rounded-full border border-[#8707ff]/30 shadow-sm"
              />
              <span className="text-sm">{localUser.username}</span>
              <button
                onClick={handleLogoutClick}
                className="ml-auto text-sm hover:text-[#ff4d4d]"
              >
                Выйти
              </button>
            </div>
          ) : (
            <button
              onClick={handleSteamLogin}
              className="w-full mt-2 px-4 py-2 bg-[#8707ff]/20 text-white text-sm rounded hover:bg-[#8707ff]/40"
            >
              Войти через Steam
            </button>
          )}
        </div>
      </div>
    )}

    {/* Мобильное раскрывающееся меню */}
    {mobileMenuOpen && (
      <div className="xl:hidden w-full mt-2 bg-[#1b1b2f] rounded-md px-4 py-4 flex flex-col gap-3">

        {/* Ссылки меню */}
        <a href="/" className="hover:text-[#8707ff]">{translations[language].popular}</a>
        <a href="/account/profile" className="hover:text-[#8707ff]">{translations[language].profile}</a>
        <a href="/account/portfolio" className="hover:text-[#8707ff]">{translations[language].portfolio}</a>
        <a href="/account/inventory" className="hover:text-[#8707ff]">{translations[language].inventory}</a>
        <a href="/other/faq" className="hover:text-[#8707ff]">{translations[language].faq}</a>

        {/* Поиск */}
        <div className="mt-2">
          <SearchWithFilter
            onFiltersApply={(filters) => {
              setSearchFilters(filters)
              onFiltersApply?.(filters)
            }}
          />
        </div>

        {/* Валюта и язык */}
        <div className="flex flex-col gap-2 mt-3">
          {/* Валюта */}
          <div>
            <button
              onClick={handleCurrencyClick}
              className="w-full flex items-center justify-between gap-2 border border-[#8707ff] px-3 py-2 rounded text-white text-sm"
            >
              <span className="font-bold">{currencySymbols[currency]}</span>
              <span>{currency}</span>
            </button>

            {currencyOpen && (
              <div className="mt-2 w-full bg-[#1b1b2f] rounded-md py-2 px-3 z-50">
                {currencies.map((cur) => (
                  <div
                    key={cur}
                    onClick={() => {
                      setCurrency(cur)
                      setCurrencyOpen(false)
                      localStorage.setItem("currency", cur)
                    }}
                    className="flex items-center px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                    role="option"
                    aria-selected={currency === cur}
                  >
                    <span className="mr-2 font-bold text-[#8707ff]">{currencySymbols[cur]}</span>
                    <span>{cur}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Язык */}
          <div>
            <button
              onClick={handleLanguageClick}
              className="w-full flex items-center justify-between gap-2 border border-[#8707ff] px-3 py-2 rounded text-white text-sm"
            >
              <FlagIcon lang={language} />
              <span>{language}</span>
            </button>

            {languageOpen && (
              <div className="mt-2 w-full bg-[#1b1b2f] rounded-md py-2 px-3 z-50">
                {languages.map((lang) => (
                  <div
                    key={lang}
                    onClick={() => handleChangeLanguage(lang)}
                    className="flex items-center justify-between px-3 py-1 cursor-pointer hover:bg-[#8707ff] hover:text-black transition rounded select-none"
                  >
                    <div className="flex items-center space-x-2">
                      <FlagIcon lang={lang} />
                      <span>{lang}</span>
                    </div>
                    {lang === language && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 text-[#8707ff]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Войти / профиль */}
        <div className="mt-3">
          {localUser ? (
            <div className="flex items-center gap-2 text-white">
              <img
                src={localUser.avatar}
                alt="avatar"
                className="w-7 h-7 rounded-full border border-[#8707ff]/30 shadow-sm"
              />
              <span className="text-sm">{localUser.username}</span>
              <button
                onClick={handleLogoutClick}
                className="ml-auto text-sm hover:text-[#ff4d4d]"
              >
                Выйти
              </button>
            </div>
          ) : (
            <button
              onClick={handleSteamLogin}
              className="w-full mt-2 px-4 py-2 bg-[#8707ff]/20 text-white text-sm rounded hover:bg-[#8707ff]/40"
            >
              Войти через Steam
            </button>
          )}
        </div>
      </div>
    )}
    </header>
  )
}