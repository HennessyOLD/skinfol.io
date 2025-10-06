"use client"

import React, { useState, useEffect } from "react"
import MarketSwitcher from "@/components/TOPbars/SideBar/radiobutton"

type TopbarFilterItem = { key: string; value: string }

interface FilterCategory {
  title: string
  icon?: React.ReactNode
  items: (TopbarFilterItem & { icon?: React.ReactNode })[]
}

interface FilterBarProps {
  language: string
  currency: string
  filtersAreReady: boolean
  setFiltersAreReady: React.Dispatch<React.SetStateAction<boolean>>
  externalFilters: TopbarFilterItem[]
  onExternalFiltersChange: (filters: TopbarFilterItem[]) => void
  onPlatformChange?: (platform: "STEAM MARKET" | "MARKET CS:GO") => void
  onSourceChange?: (source: "sidebar" | "topbar") => void
  topbarFilters: TopbarFilterItem[]
  setTopbarFilters: React.Dispatch<React.SetStateAction<TopbarFilterItem[]>>
  sidebarFilters: TopbarFilterItem[]
  setSidebarFilters: React.Dispatch<React.SetStateAction<TopbarFilterItem[]>>
}

export const translations = {
  RU: {
    categories: {
      "PLATFORMS": "ПЛОЩАДКИ",
      "KNIVES": "НОЖИ",
      "GLOVES": "ПЕРЧАТКИ",
      "PISTOLS": "ПИСТОЛЕТЫ",
      "RIFLES": "ВИНТОВКИ",
      "SMGS": "ПП",
      "HEAVY": "ТЯЖЕЛОЕ",
      "OTHER": "ДРУГОЕ",
    },
    items: {
      // платформы
      "STEAM MARKET": "STEAM MARKET",
      "MARKET CS:GO": "MARKET CS:GO",

      // ножи
      "Karambit": "Керамбит",
      "Butterfly Knife": "Нож-бабочка",
      "Bayonet": "Штык-нож",
      "M9 Bayonet": "Штык-нож M9",
      "Flip Knife": "Нож с лезвием-крюком",
      "Huntsman Knife": "Охотничий нож",
      "Falchion Knife": "Фальшион",
      "Bowie Knife": "Нож Боуи",
      "Shadow Daggers": "Тычковые ножи",
      "Navaja Knife": "Наваха",
      "Stiletto Knife": "Стилет",
      "Talon Knife": "Коготь",
      "Ursus Knife": "Складной нож",
      "Classic Knife": "Классический нож",
      "Skeleton Knife": "Скелетный нож",
      "Paracord Knife": "Паракорд-нож",
      "Survival Knife": "Нож выживания",
      "Nomad Knife": "Нож «Бродяга»",
      "Gut Knife": "Нож с лезвием-крюком",
      "Kukri Knife": "Кукри",

      // перчатки
      "Sport Gloves": "Спортивные перчатки",
      "Driver Gloves": "Водительские перчатки",
      "Hand Wraps": "Обмотки рук",
      "Moto Gloves": "Мотоциклетные перчатки",
      "Specialist Gloves": "Перчатки спецназа",
      "Hydra Gloves": "Перчатки «Гидра»",
      "Broken Fang Gloves": "Перчатки «Сломанный клык»",
      "Bloodhound Gloves": "Перчатки «Бладхаунд»",

      // пистолеты
      "Glock-18": "Glock-18",
      "USP-S": "USP-S",
      "P2000": "P2000",
      "P250": "P250",
      "Dual Berettas": "Dual Berettas",
      "Five-SeveN": "Five-SeveN",
      "CZ75-Auto": "CZ75-Auto",
      "Tec-9": "Tec-9",
      "Desert Eagle": "Desert Eagle",
      "R8 Revolver": "Револьвер R8",

      // винтовки
      "AK-47": "AK-47",
      "M4A4": "M4A4",
      "M4A1-S": "M4A1-S",
      "FAMAS": "FAMAS",
      "Galil AR": "Автомат «Галиль»",
      "SG 553": "SG 553",
      "AUG": "AUG",
      "AWP": "AWP",
      "SSG 08": "SSG 08",
      "SCAR-20": "SCAR-20",
      "G3SG1": "G3SG1",

      // ПП
      "MP9": "MP9",
      "MAC-10": "MAC-10",
      "MP7": "MP7",
      "UMP-45": "UMP-45",
      "P90": "P90",
      "PP-Bizon": "ПП-19 «Бизон»",
      "MP5-SD": "MP5-SD",

      // тяжёлое
      "Nova": "Nova",
      "XM1014": "XM1014",
      "MAG-7": "MAG-7",
      "Sawed-Off": "Sawed-Off",
      "M249": "M249",
      "Negev": "Негев",

      // другое
      "Stiker": "Наклейки", 
      "Graffiti": "Граффити", 
      "Souvenir": "Сувенирные наборы",      
      "Pins": "Пины",      
      "Case": "Кейсы",
      "Autograph Capsule": "Капсулы с автографами",
      "Patch Capsule": "Капсулы с нашивками",      
      "Sticker Capsule": "Капсулы с наклейками",
      "Music Kit Box": "Наборы музыки",
      "Charm": "Брелоки",                           // по hash_name: Charm
      "Patch": "Нашивки",   
      "Agents": "Агенты",                          // collection = Agents
      "Keys": "Ключи",                             // hash_name: Key
      "Collectible": "Коллекционный предметы"    
    }
  },

  EN: {
    categories: {
      "ПЛОЩАДКИ": "PLATFORMS",
      "НОЖИ": "KNIVES",
      "ПЕРЧАТКИ": "GLOVES",
      "ПИСТОЛЕТЫ": "PISTOLS",
      "ВИНТОВКИ": "RIFLES",
      "ПП": "SMGS",
      "ТЯЖЕЛОЕ": "HEAVY",
      "ДРУГОЕ": "OTHER",
    },
    items: {
      "Stiker": "Stikers", 
      "Graffiti": "Graffiti", 
      "Souvenir": "Souvenir Packages",      
      "Pins": "Pins",      
      "Case": "Cases",
      "Autograph Capsule": "Autograph Capsules",
      "Patch Capsule": "Patch Capsules",      
      "Sticker Capsule": "Sticker Capsules",
      "Music Kit Box": "Music Kit Boxs",
      "Charm": "Charms",                           // по hash_name: Charm
      "Patch": "Patchs",   
      "Agents": "Agents",                          // collection = Agents
      "Keys": "Keys",                             // hash_name: Key
      "Collectible": "Collectibles"  
    }
  }
};

// Компоненты для иконок из локальных SVG (замени пути на свои)
const PlatformIconBIG = () => (
  <img src="/images/cs2.svg" alt="cs2" className="w-8 h-8 select-none" draggable={false} />
)
const SteamIcoBIG = () => (
  <img src="/icons/steam.svg" alt="steam" className="w-8 h-8 select-none" draggable={false} />
)
const KarambitIconBIG = () => (
  <img src="/knife/karambit.png" alt="karambit" className="w-8 h-8 select-none" draggable={false} />
)

const PlatformIcon = () => (
  <img src="/images/cs2.svg" alt="cs2" className="w-6 h-6 select-none" draggable={false} />
)
const SteamIco = () => (
  <img src="/icons/steam.svg" alt="steam" className="w-6 h-6 select-none" draggable={false} />
)
const MARKETIco = () => (
  <img src="/icons/marketcsgo.svg" alt="marketcsgo" className="w-6 h-6 select-none" draggable={false} />
)
const KarambitIcon = () => (
  <img src="/knife/karambit.png" alt="karambit" className="w-6 h-6 select-none" draggable={false} />
)
const ButterflyIcon = () => (
  <img src="/knife/butterfly.png" alt="butterfly" className="w-6 h-6 select-none" draggable={false} />
)
const BayonetIcon = () => (
  <img src="/knife/bayonet.png" alt="bayonet" className="w-6 h-6 select-none" draggable={false} />
)
const M9Icon = () => (
  <img src="/knife/m9.png" alt="m9" className="w-6 h-6 select-none" draggable={false} />
)
const FlipIcon = () => (
  <img src="/knife/flip.png" alt="flip" className="w-6 h-6 select-none" draggable={false} />
)
const HuntsmanIcon = () => (
  <img src="/knife/huntsman.png" alt="huntsman" className="w-6 h-6 select-none" draggable={false} />
)
const FalchionIcon = () => (
  <img src="/knife/falchion.png" alt="falchion" className="w-6 h-6 select-none" draggable={false} />
)
const BowieIcon = () => (
  <img src="/knife/bowie.png" alt="bowie" className="w-6 h-6 select-none" draggable={false} />
)
const ShadowIcon = () => (
  <img src="/knife/shadow.png" alt="shadow" className="w-6 h-6 select-none" draggable={false} />
)
const NavajaIcon = () => (
  <img src="/knife/navaja.png" alt="navaja" className="w-6 h-6 select-none" draggable={false} />
)
const StilettoIcon = () => (
  <img src="/knife/stiletto.png" alt="stiletto" className="w-6 h-6 select-none" draggable={false} />
)
const TalonIcon = () => (
  <img src="/knife/talon.png" alt="talon" className="w-6 h-6 select-none" draggable={false} />
)
const UrsusIcon = () => (
  <img src="/knife/ursus.png" alt="ursus" className="w-6 h-6 select-none" draggable={false} />
)
const ClassicIcon = () => (
  <img src="/knife/classic.png" alt="classic" className="w-6 h-6 select-none" draggable={false} />
)
const SkeletonIcon = () => (
  <img src="/knife/skeleton.png" alt="skeleton" className="w-6 h-6 select-none" draggable={false} />
)
const ParacordIcon = () => (
  <img src="/knife/paracord.png" alt="paracord" className="w-6 h-6 select-none" draggable={false} />
)
const SurvivalIcon = () => (
  <img src="/knife/survival.png" alt="survival" className="w-6 h-6 select-none" draggable={false} />
)
const NomadIcon = () => (
  <img src="/knife/nomad.png" alt="nomad" className="w-6 h-6 select-none" draggable={false} />
)
const GutIcon = () => (
  <img src="/knife/gut.png" alt="gut" className="w-6 h-6 select-none" draggable={false} />
)
const filterCategories: FilterCategory[] = [
  {
    title: "НОЖИ",
    items: [
      { value: "Karambit", key: "weapon", icon: <KarambitIcon /> },
      { value: "Butterfly Knife", key: "weapon", icon: <ButterflyIcon /> }, // было "Butterfly"
      { value: "Bayonet", key: "weapon", icon: <BayonetIcon /> },
      { value: "M9 Bayonet", key: "weapon", icon: <M9Icon /> },
      { value: "Flip Knife", key: "weapon", icon: <FlipIcon /> },
      { value: "Huntsman Knife", key: "weapon", icon: <HuntsmanIcon /> }, // было "Huntsman"
      { value: "Falchion Knife", key: "weapon", icon: <FalchionIcon /> }, // было "Falchion"
      { value: "Bowie Knife", key: "weapon", icon: <BowieIcon /> }, // было "Bowie"
      { value: "Shadow Daggers", key: "weapon", icon: <ShadowIcon /> },
      { value: "Navaja Knife", key: "weapon", icon: <NavajaIcon /> }, // было "Navaja"
      { value: "Stiletto Knife", key: "weapon", icon: <StilettoIcon /> }, // было "Stiletto"
      { value: "Talon Knife", key: "weapon", icon: <TalonIcon /> }, // было "Talon"
      { value: "Ursus Knife", key: "weapon", icon: <UrsusIcon /> }, // было "Ursus"
      { value: "Classic Knife", key: "weapon", icon: <ClassicIcon /> }, // было "Classic"
      { value: "Skeleton Knife", key: "weapon", icon: <SkeletonIcon /> }, // было "Skeleton"
      { value: "Paracord Knife", key: "weapon", icon: <ParacordIcon /> }, // было "Paracord"
      { value: "Survival Knife", key: "weapon", icon: <SurvivalIcon /> }, // было "Survival"
      { value: "Nomad Knife", key: "weapon", icon: <NomadIcon /> }, // было "Nomad"
      { value: "Gut Knife", key: "weapon", icon: <GutIcon /> }, // было "Gut"
    ],
  },
  {
    title: "ПЕРЧАТКИ",
    items: [
      { value: "Sport Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Driver Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Hand Wraps", key: "weapon", icon: <PlatformIcon /> },
      { value: "Moto Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Specialist Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Hydra Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Broken Fang Gloves", key: "weapon", icon: <PlatformIcon /> },
      { value: "Bloodhound Gloves", key: "weapon", icon: <PlatformIcon /> },
    ],
  },
  {
    title: "ПИСТОЛЕТЫ",
    items: [
      { value: "Glock-18", key: "weapon", icon: <PlatformIcon /> },
      { value: "USP-S", key: "weapon", icon: <PlatformIcon /> },
      { value: "P2000", key: "weapon", icon: <PlatformIcon /> },
      { value: "P250", key: "weapon", icon: <PlatformIcon /> },
      { value: "Dual Berettas", key: "weapon", icon: <PlatformIcon /> },
      { value: "Five-SeveN", key: "weapon", icon: <PlatformIcon /> },
      { value: "CZ75-Auto", key: "weapon", icon: <PlatformIcon /> },
      { value: "Tec-9", key: "weapon", icon: <PlatformIcon /> },
      { value: "Desert Eagle", key: "weapon", icon: <PlatformIcon /> },
      { value: "R8 Revolver", key: "weapon", icon: <PlatformIcon /> },
    ],
  },
  {
    title: "ВИНТОВКИ",
    items: [
      { value: "AK-47", key: "weapon", icon: <PlatformIcon /> },
      { value: "M4A4", key: "weapon", icon: <PlatformIcon /> },
      { value: "M4A1-S", key: "weapon", icon: <PlatformIcon /> },
      { value: "FAMAS", key: "weapon", icon: <PlatformIcon /> },
      { value: "Galil AR", key: "weapon", icon: <PlatformIcon /> },
      { value: "SG 553", key: "weapon", icon: <PlatformIcon /> },
      { value: "AUG", key: "weapon", icon: <PlatformIcon /> },
      { value: "AWP", key: "weapon", icon: <PlatformIcon /> },
      { value: "SSG 08", key: "weapon", icon: <PlatformIcon /> },
      { value: "SCAR-20", key: "weapon", icon: <PlatformIcon /> },
      { value: "G3SG1", key: "weapon", icon: <PlatformIcon /> },
    ],
  },
  {
    title: "ПП",
    items: [
      { value: "MP9", key: "weapon", icon: <PlatformIcon /> },
      { value: "MAC-10", key: "weapon", icon: <PlatformIcon /> },
      { value: "MP7", key: "weapon", icon: <PlatformIcon /> },
      { value: "UMP-45", key: "weapon", icon: <PlatformIcon /> },
      { value: "P90", key: "weapon", icon: <PlatformIcon /> },
      { value: "PP-Bizon", key: "weapon", icon: <PlatformIcon /> },
      { value: "MP5-SD", key: "weapon", icon: <PlatformIcon /> },
    ],
  },
  {
    title: "ТЯЖЕЛОЕ",
    items: [
      { value: "Nova", key: "weapon", icon: <PlatformIcon /> },
      { value: "XM1014", key: "weapon", icon: <PlatformIcon /> },
      { value: "MAG-7", key: "weapon", icon: <PlatformIcon /> },
      { value: "Sawed-Off", key: "weapon", icon: <PlatformIcon /> },
      { value: "M249", key: "weapon", icon: <PlatformIcon /> },
      { value: "Negev", key: "weapon", icon: <PlatformIcon /> },
    ],
  },
  {
    title: "ДРУГОЕ",
    items: [
      { value: "Stiker", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в hash_name Stiker
      { value: "Graffiti", key: "type", icon: <PlatformIcon /> },
      { value: "Souvenir", key: "type", icon: <PlatformIcon /> },
      { value: "Pins", key: "type", icon: <PlatformIcon /> },
      { value: "Case", key: "type", icon: <PlatformIcon /> }, // было "Cases"
      { value: "Autograph Capsule", key: "type", icon: <PlatformIcon /> }, // было "Autograph Capsules"
      { value: "Patch Capsule", key: "type", icon: <PlatformIcon /> }, // было "Patch Capsules"      
      { value: "Sticker Capsule", key: "type", icon: <PlatformIcon /> }, // было "Sticker Capsules"
      { value: "Music Kit Box", key: "type", icon: <PlatformIcon /> }, // было "Music Kits"
      { value: "Charm", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в hash_name Charm
      { value: "Patch", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в hash_name Patch
      { value: "Agents", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в collection Agents
      { value: "Keys", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в hash_name Key
      { value: "Collectible", key: "type", icon: <PlatformIcon /> }, // искать будем по поиску в collection Collectible
    ],
  },
];

export default function FilterBar({
  language,
  currency,
  externalFilters = [],
  onExternalFiltersChange,
  onPlatformChange,
  setFiltersAreReady,
  onSourceChange,
  sidebarFilters,
  topbarFilters,
  setSidebarFilters,
  setTopbarFilters,
}: FilterBarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [selectedPlatform, setSelectedPlatform] = useState<"STEAM MARKET" | "MARKET CS:GO">("STEAM MARKET")

  useEffect(() => {
    const savedPlatform = localStorage.getItem("selectedPlatform")
    if (savedPlatform === "STEAM MARKET" || savedPlatform === "MARKET CS:GO") {
      setSelectedPlatform(savedPlatform)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("selectedPlatform", selectedPlatform)
    onPlatformChange?.(selectedPlatform)
  }, [selectedPlatform])

  const toggleMenu = (index: number) => {
    setOpenIndex(prev => (prev === index ? null : index))
  }

  const translateLabel = (type: "categories" | "items", text: string): string => {
    if (!text || typeof text !== "string") return ""
    return translations[language]?.[type]?.[text] || text
  }

  const handleItemClick = (
    item: TopbarFilterItem & { icon?: React.ReactNode }
  ) => {
    const alreadyExists = externalFilters.some(
      (f) => f.key === item.key && f.value === item.value
    )

    if (!alreadyExists) {
      const updated = [...externalFilters, { key: item.key, value: item.value }]
      onExternalFiltersChange?.(updated)
      
      // ❗ Определяем куда сохранять: sidebar или topbar
      const source = localStorage.getItem("filterSource") as "sidebar" | "topbar" | null
      const key = source === "sidebar" ? "sidebarFilters" : "topbarFilters"
      localStorage.setItem(key, JSON.stringify(updated))
    }

    setOpenIndex(null)
    onSourceChange?.("sidebar")
    localStorage.setItem("filterSource", "sidebar")
  }

  const handleFilterRemove = (keyToRemove: string, valueToRemove: string) => {
    const idToRemove = `${keyToRemove}:${valueToRemove}`

    const newSidebar = sidebarFilters.filter(
      (f) => `${f.key}:${f.value}` !== idToRemove
    )
    if (newSidebar.length !== sidebarFilters.length) {
      setSidebarFilters(newSidebar)
      localStorage.setItem("sidebarFilters", JSON.stringify(newSidebar))
      return
    }

    const newTopbar = topbarFilters.filter(
      (f) => `${f.key}:${f.value}` !== idToRemove
    )
    if (newTopbar.length !== topbarFilters.length) {
      setTopbarFilters(newTopbar)
      localStorage.setItem("topbarFilters", JSON.stringify(newTopbar))
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 px-2 sm:px-4 md:px-6 xl:px-8">
      {/* 🔹 Категории фильтров */}
      <ul className="flex justify-center flex-wrap text-gray-300 text-sm font-semibold gap-1">
        {filterCategories.map((category, index) => (
          <li key={category.title} className="relative max-w-[48%] sm:max-w-[180px] w-full sm:w-auto">
            <button
              onClick={() => toggleMenu(index)}
              className={`flex items-center space-x-0.5 px-3 py-2 rounded-[10px] text-white
                hover:text-[#8707ff] focus:outline-none w-full justify-center transition-colors duration-200`}
              aria-expanded={openIndex === index}
              aria-haspopup="true"
            >
              <div className="flex-shrink-0 flex items-center">{category.icon}</div>
              <span className="whitespace-nowrap text-xs sm:text-sm">
                {translateLabel("categories", category.title)}
              </span>
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${openIndex === index ? "rotate-180" : ""}`}
                fill="none"
                stroke="#ffff"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {openIndex === index && (
              <ul
                className="absolute top-full left-0 mt-1 w-52 bg-[#1b1b2f] rounded-md py-2 z-50 text-gray-300 text-xs font-normal"
                role="menu"
                aria-label={`${translateLabel("categories", category.title)} options`}
              >
                {category.items.map((item) => (
                  <li
                    key={item.value}
                    className="flex items-center px-4 py-2 hover:bg-[#8707ff] hover:text-black cursor-pointer transition-colors duration-200"
                    onClick={() => handleItemClick(item)}
                    role="menuitem"
                    tabIndex={0}
                  >
                    <div className="mr-2 flex-shrink-0 flex items-center">{item.icon}</div>
                    <span className="whitespace-nowrap">
                      {translateLabel("items", item.value)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {/* 🔻 Market Switcher + выбранные фильтры */}
      <div className="flex flex-col w-full px-4 sm:px-8 md:px-14">
        <div className="flex flex-wrap items-start gap-3 sm:gap-4">
          <MarketSwitcher
            selected={selectedPlatform}
            onChange={(value) => setSelectedPlatform(value)}
          />

          {externalFilters.map((filter) => {
            if (!filter?.key || !filter?.value) return null
            return (
              <div
                key={`${filter.key}-${filter.value}`}
                className="flex items-center gap-1 bg-[#8707ff]/10 text-[#8707ff] px-3 py-1 rounded-full text-sm font-medium border border-[#8707ff] shadow"
                title={filter.key}
              >
                <span>{translateLabel("items", filter.value)}</span>
                <button
                  onClick={() => handleFilterRemove(filter.key, filter.value)}
                  className="text-white hover:text-white transition"
                >
                  ×
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
