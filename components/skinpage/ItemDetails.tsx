"use client"

import React, { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import axios from "axios"
import { useRouter } from "next/navigation"
import { useExchangeRate } from "@/components/hooks/useExchangeRate"
import { WearRange } from "@/components/skinpage/WearRange"
import { ContainersBlock } from "@/components/skinpage/ContainersBlock"
import { SummaryBlock } from "@/components/skinpage/SummaryBlock"
import { MarketCard } from "@/components/skinpage/MarketCard"
import { Button } from "@/components/portfolio/sections/botton";
import AddItemModal from "@/components/skinpage/AddItemModal";
const PriceChart = dynamic(() => import("@/components/skinpage/steam_graphs/PriceChart.client"), {
  ssr: false,
  loading: () => <div className="text-white/40 text-sm">Загрузка графика…</div>,
})

import type {
  ItemInfoBlock,
  HistoryEntry
} from "@/types"

function slugify(str?: string | null) {
  if (!str || typeof str !== "string") return "unknown-item"
  return str
    .toLowerCase()
    .replace(/[|()★™®]/g, "")  
    .replace(/[^a-z0-9а-яё\s-]/gi, "") 
    .replace(/\s+/g, "-")      
    .replace(/-+/g, "-")       
    .replace(/^-+|-+$/g, "")   
}
interface ExtraInfo {
  wear_name?: string
  weapon?: string
  inspect_link?: string
  market_inspect_link?: string
  background_color?: string // ← теперь из Rarity
}

interface ItemDetailsProps {
  item: ItemInfoBlock
  language: string
  currency: string
}

type HistoryRange = "15" | "30" | "90" | "360" | "all0";

type HistoryMap = Record<
  string,
  {
    "15"?: HistoryEntry[];
    "30"?: HistoryEntry[];
    "90"?: HistoryEntry[];
    "360"?: HistoryEntry[];
    all0?: HistoryEntry[];
  }
>;

function mapToLocalImage(url: string | null | undefined): string {
  if (!url) return "/images/cs2.svg"

  try {
    const decoded = decodeURIComponent(url)

    // ищем "/static/"
    const idx = decoded.indexOf("/static/")
    if (idx === -1) return "/images/cs2.svg"

    // путь относительно public
    let localPath = decoded.slice(idx) // например /static/panorama/images/...

    // заменить .png / .PNG на .webp
    localPath = localPath.replace(/\.png$/i, ".webp")

    return localPath
  } catch (e) {
    console.error("mapToLocalImage error:", e)
    return "/images/cs2.svg"
  }
}


export default function ItemDetails({ item, language, currency }: ItemDetailsProps) {
  const router = useRouter()
  const [items, setItems] = useState<ItemInfoBlock[]>([])
  const [selectedItemRange2, setSelectedItemRange2] = useState<HistoryRange>("15")
  const [historyMap, setHistoryMap] = useState<HistoryMap>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const itemHistory = historyMap[item.market_hash_name]?.[selectedItemRange2] || [];
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');  
  const [qualityPrices, setQualityPrices] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true) 
  const [userId, setUserId] = useState<number | null>(null);
  const historyClearRef = useRef<() => void>();
  const [folders, setFolders] = useState<string[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>(""); // Текущая активная папка


  const exchangeRate = useExchangeRate(currency) ?? 1
  const getConverted = (price?: number): string => {
    if (typeof price !== "number" || !exchangeRate) return "—"
    return (price * exchangeRate).toFixed(2)
  }

  useEffect(() => {
    const stored = localStorage.getItem("user_id");
    if (stored) {
      const uid = Number(stored);
      setUserId(uid);

      fetch(`https://api.skinfol.io/folders?user_id=${uid}`)
        .then((res) => res.json())
        .then((data: { folders: string[] }) => {
          if (!Array.isArray(data.folders)) {
            console.warn("⚠️ Неверный формат папок:", data);
            return;
          }

          setFolders(data.folders);

          const saved = localStorage.getItem("activeFolder");
          if (saved && data.folders.includes(saved)) {
            setActiveFolder(saved);
          } else {
            setActiveFolder(data.folders[0] || "Основной");
          }
        })
        .catch((err) => console.error("❌ Ошибка при загрузке папок:", err));
    }
  }, []);

  // Символ валюты в зависимости от валюты
  const currencySymbol = {
    USD: "$",
    RUB: "₽",
    EUR: "€",
  }[currency] || "$"

  const baseName = (item.market_hash_name ?? "").replace?.(/\s+\(([^)]+)\)$/, "") || ""

  const [extraInfo, setExtraInfo] = useState<ExtraInfo>({})

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`https://api.skinfol.io/price-history`, {
          params: { hash_name: item.market_hash_name },
        });

        const raw: [string, number, number][] = res.data?.median_avg_prices_3650days;
        if (!Array.isArray(raw)) return;

        const fullHistory = raw.map(([date, price, volume]) => ({
          date,
          price: Number(price),
          volume: Number(volume),
        }));

        const sliced = {
          "15": fullHistory.slice(-15),
          "30": fullHistory.slice(-30),
          "90": fullHistory.slice(-90),
          "360": fullHistory.slice(-360),
          all0: fullHistory,
        };

        setHistoryMap({ [item.market_hash_name]: sliced });
      } catch (err) {
        console.error("Ошибка при загрузке истории цен:", err);
      }
    };

    fetchHistory();
  }, [item.market_hash_name]);

  const rarityColors: Record<string, string> = {
    "Consumer Grade": "#b0c3d9",
    "Industrial Grade": "#5e98d9",
    "Mil-Spec Grade": "#4b69ff",
    "Restricted": "#8847ff",
    "Classified": "#d32ce6",
    "Covert": "#eb4b4b",
    "Contraband": "#e4ae39",
  }

  const handleAddItemSubmit = async (data: {
    item_name: string;
    buy_price: number;
    amount: number;
    currency: string;
    buy_date: string;
    folder: string;
  }) => {
    if (!userId) return;

    try {
      const res = await fetch("https://api.skinfol.io/items/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, user_id: userId }),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("❌ Ошибка при добавлении предмета:", result);
        return;
      }

      setShowAddModal(false); // Закрываем модалку

      // 🧹 Централизованно сбрасываем кэш истории (и setHistoryMap, и historyCache)
      historyClearRef.current?.();
    } catch (err) {
      console.error("Ошибка при добавлении предмета:", err);
    }
  };

  useEffect(() => {
    const fetchExtraInfo = async () => {
      try {
        const res = await fetch(`https://api.skinfol.io/skins_extrainfo/${encodeURIComponent(item.market_hash_name)}`)
        const data = await res.json()

        const rarityTag = data.tags?.find((tag: any) => tag.category === "Rarity")
        const background_color = rarityTag?.color
          ? `#${rarityTag.color}`
          : rarityTag?.name && rarityColors[rarityTag.name]
          ? rarityColors[rarityTag.name]
          : undefined

        if (!background_color) {
          console.warn("⚠️ Цвет не найден для предмета:", {
            market_hash_name: item.market_hash_name,
            rarityTag,
            tags: data.tags,
          })
        }

        setExtraInfo({
          wear_name: data.wear_name,
          weapon: data.weapon,
          inspect_link: data.inspect_link,
          market_inspect_link: data.market_inspect_link,
          background_color,
        })
      } catch (err) {
        console.error("Ошибка загрузки дополнительной информации:", err)
      }
    }

    if (item?.market_hash_name) {
      fetchExtraInfo()
    }
  }, [item.market_hash_name])

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch(`https://api.skinfol.io/quality_prices/${encodeURIComponent(baseName)}.json`)
        const data = await res.json()
        setQualityPrices(data)
      } catch (err) {
        console.error("Ошибка загрузки цен по качествам:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchPrices()
  }, [item.market_hash_name])

  const handleClick = (quality: string) => {
    const fullName = `${baseName} ${quality}`
    const slug = slugify(fullName)
    router.push(`/item/${slug}`)
  }

  return (
    <div className="relative bg-[#8707ff]/10 rounded-xl px-4 sm:px-6 py-3 max-w-full overflow-x-auto">
      {/* Кнопка назад */}
      <button
        type="button"
        onClick={() => router.back()}
        className="bg-[#8707ff]/30 text-center w-36 rounded-2xl h-8 relative text-[#ffffff] text-xl font-semibold group mt-2"
      >
        <div className="bg-[#8707ff] rounded-xl h-6 w-1/4 flex items-center justify-center absolute left-1 top-[4px] group-hover:w-[136px] z-10 duration-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1024 1024"
            height="25px"
            width="25px"
          >
            <path
              d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
              fill="#ffffff"
            ></path>
            <path
              d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
              fill="#ffffff"
            ></path>
          </svg>
        </div>
        <p className="translate-x-2">Назад</p>
      </button>
      
      {/* Основной контент: левая и правая колонка */}
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-4 mt-4">
      {/* Левая колонка */}
      <div className="space-y-6">
        <div className="bg-[#8707ff]/10 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
          <div className="flex flex-col items-center mb-4">
            <div className="relative w-48 sm:w-64 h-48 sm:h-64 mb-4 flex items-center justify-center">
              {extraInfo?.background_color && (
                <div
                  className="absolute w-32 h-32 rounded-full blur-[90px] opacity-90 z-0"
                  style={{ backgroundColor: extraInfo.background_color }}
                />
              )}
              <img
                src={mapToLocalImage(item.image)}
                alt={item.market_name}
                className="relative z-10 w-full h-full object-contain"
              />
            </div>
            <div className="flex justify-center gap-3 text-xs text-white/70">
              <a
                href={`https://steamcommunity.com/market/listings/730/${encodeURIComponent(item.market_hash_name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                On Steam ↗
              </a>
            </div>
          </div>

          {!loading && Object.values(qualityPrices).some((val) => val > 0) && (
            <div className="bg-[#1e293b]/10 rounded-lg overflow-hidden">
              {Object.entries(qualityPrices)
                .filter(([_, value]) => value > 0)
                .map(([label, value]) => (
                  <button
                    key={label}
                    onClick={() => handleClick(label)}
                    className="flex justify-between items-center w-full px-4 py-2 border-t border-white/10 text-sm hover:bg-white/5 transition-colors"
                  >
                    <span className={label.includes("StatTrak") ? "text-orange-400" : "text-white"}>
                      {label}
                    </span>
                    <span className="font-semibold">
                      {currencySymbol} {getConverted(value)}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Модалка */}
        {showAddModal && (
          <AddItemModal
            itemName={item.market_hash_name} // ← передаём название
            folderName={activeFolder}
            selectedFolders={folders}
            onSubmit={handleAddItemSubmit}
            onClose={() => setShowAddModal(false)}
          />
        )}

        {userId && (
          <div className="flex justify-center mt-4">
            <Button onAdd={() => setShowAddModal(true)} />
          </div>
        )}

        {/* Информация */}
        <div className="flex flex-col gap-4 mt-6">
          <div className="bg-[#8707ff]/10 rounded-2xl p-4 sm:p-6 text-white shadow-lg">
              <SummaryBlock
                type={item.type}
                weapon={item.weapon}
                rarity={item.rarity}
                collection={item.collection}
                popularity={item.popularity}
              />
              </div>
              {typeof item.min_float === "number" && typeof item.max_float === "number" && (
                <div className="bg-[#8707ff]/10 rounded-2xl p-6 text-white shadow-lg"> 
                  <WearRange minFloat={item.min_float} maxFloat={item.max_float} />
                </div>
              )}
              {Array.isArray(item.case_list) && item.case_list.length > 0 && (
                <div className="bg-[#8707ff]/10 rounded-2xl p-6 text-white shadow-lg"> 
                  <ContainersBlock caseIds={item.case_list} language={language} />
                </div>
              )}
            </div>
        </div>

      {/* Правая колонка */}
      <div className="space-y-6">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold break-words">{item.name || item.market_name}</h1>
        <div
          className="text-sm sm:text-base text-white/70 leading-relaxed break-words whitespace-pre-line [&_i]:not-italic [&_i]:text-white/80"
          dangerouslySetInnerHTML={{
            __html: item.description
              .replace(/\\n/g, "<br />")
              .replace(/\n\n/g, "<br /><br />")
              .replace(/\n/g, "<br />")
          }}
        />

        <div className="flex flex-col xl:flex-row gap-4">
          {/* STEAM */}
          <MarketCard
            title="STEAMCOMMUNITY"
            trustpilotDomain="www.steampowered.com"
            item={item}
            currencySymbol={currencySymbol}
            marketUrl={`https://steamcommunity.com/market/listings/730/${encodeURIComponent(item.market_hash_name)}`}
            frontStats={[
              { label: "Продано", value: `${item.sold_24h} шт.` },
              { label: "Цена", value: `${getConverted(item.latest)} ${currencySymbol}` },
              { label: "Средняя", value: `${getConverted(item.avg_price)} ${currencySymbol}` },
              { label: "Безопасная", value: `${getConverted(item.safe_24h)} ${currencySymbol}` },
            ]}
            backStats={[
              { label: "Макс. цена", value: `${getConverted(item.max_price)} ${currencySymbol}` },
              { label: "Мин. цена", value: `${getConverted(item.min_price)} ${currencySymbol}` },
              { label: "Медианная", value: `${getConverted(item.median_price)} ${currencySymbol}` },
              { label: "Продано за 7д", value: `${item.sold_7d} шт.` },
              { label: "Продано за 30д", value: `${item.sold_30d} шт.` },
              { label: "Продано за 90д", value: `${item.sold_90d} шт.` },
              { label: "Безопасная 7д", value: `${getConverted(item.safe_7d)} ${currencySymbol}` },
              { label: "Безопасная 30д", value: `${getConverted(item.safe_30d)} ${currencySymbol}` },
              { label: "Безопасная 90д", value: `${getConverted(item.safe_90d)} ${currencySymbol}` },
            ]}
          />

          {/* MARKET CS:GO */}
          <MarketCard
            title="MARKET CS:GO"
            trustpilotDomain="market.csgo.com"
            item={item}
            currencySymbol={currencySymbol}
            marketUrl={`https://market.csgo.com/?search=${encodeURIComponent(item.market_hash_name)}`}
            frontStats={[
              { label: "Текущая цена", value: `${getConverted(item.market_price)} ${currencySymbol}` },
              { label: "Средняя цена", value: `${getConverted(item.market_avg_price)} ${currencySymbol}` },
              { label: "Макс. цена", value: `${getConverted(item.market_max_price)} ${currencySymbol}` },
              { label: "Мин. цена", value: `${getConverted(item.market_min_price)} ${currencySymbol}` },
            ]}
            backNote="Подробная статистика"
          />
        </div>

        {/* 📊 График предмета */}
        <div className="w-full mt-2 border border-[#8707ff] rounded-xl p-4 bg-[#8707ff]/10">
          <div className="flex justify-end mb-4">
            {/* 📱 Селектор на телефонах */}
            <div className="sm:hidden w-full max-w-xs">
              <select
                value={selectedItemRange2}
                onChange={(e) => setSelectedItemRange2(e.target.value as HistoryRange)}
                className="w-full px-4 py-2 bg-[#8707ff]/20 border border-[#8707ff] text-white rounded-full text-sm"
              >
                <option value="15">15 дней</option>
                <option value="30">30 дней</option>
                <option value="90">90 дней</option>
                <option value="360">360 дней</option>
                <option value="all0">всё время</option>
              </select>
            </div>

            {/* 💻 Радиокнопки на планшетах и выше */}
            <div className="hidden sm:flex relative bg-[#8707ff]/10 rounded-full p-1 gap-2 shadow-inner shadow-black/30 w-fit">
              {["15", "30", "90", "360", "all0"].map((value) => (
                <span className="relative" key={value}>
                  <input
                    type="radio"
                    id={`item2-range-${value}`}
                    name="item2-history-range"
                    value={value}
                    checked={selectedItemRange2 === value}
                    onChange={() => setSelectedItemRange2(value as HistoryRange)}
                    className="hidden"
                  />
                  <label
                    htmlFor={`item2-range-${value}`}
                    className={`px-4 py-2 rounded-full font-semibold cursor-pointer transition-colors z-10
                      ${selectedItemRange2 === value ? "text-white" : "text-[#ccc] hover:text-[#8707ff]"}`}
                  >
                    {{
                      "15": "15 дней",
                      "30": "30 дней",
                      "90": "90 дней",
                      "360": "360 дней",
                      "all0": "всё время",
                    }[value]}
                  </label>
                  {selectedItemRange2 === value && (
                    <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 h-[2px] w-10 rounded bg-[#8707ff]" />
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full">
            {Array.isArray(itemHistory) && itemHistory.length > 0 ? (
              <PriceChart
                selectedRange={selectedItemRange2}
                currency={currency}
                history={itemHistory.map((h) => ({
                  date: h.date,
                  price: h.price,
                  volume: h.volume,
                }))}
              />
            ) : (
              <div className="text-white/40 text-sm flex items-center justify-center h-full">
                Нет данных для отображения графика
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
)
}