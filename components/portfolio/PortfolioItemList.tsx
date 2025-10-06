"use client"

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { PortfolioItem, HistoryMap, HistoryEntry } from "@/types";
import { useExchangeRate } from "@/components/hooks/useExchangeRate"
import EditItemModal from "@/components/portfolio/sections/EditItemModal";
import dynamic from "next/dynamic"
import { List, LayoutGrid, Trash2, Pencil, Copy, MoreHorizontal  } from "lucide-react"
import axios from "axios";

const PriceChart = dynamic(() => import("@/components/portfolio/sections/steam_graphs/PriceChart.client"), {
  ssr: false,
  loading: () => <div className="text-white/40 text-sm">Загрузка графика…</div>,
})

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


interface Props {
  items: PortfolioItem[];
  refresh: () => void;
  currency: string;
  selectedFolders: string[];
  commission: { steam_fee: number; csgo_fee: number };
  onHistoryMapChange?: (map: HistoryMap) => void;
  historyClearRef?: React.MutableRefObject<(() => void) | undefined>;
  allFolders: string[]; // ✅ добавлено
  user_id: number;
}

// Вне компонента (в начале файла или выше компонента)
const historyCache = new Map<
  string,
  { data: HistoryMap; timestamp: number }
>();
const CACHE_TTL = 30 * 60 * 1000; // 30 минут

type HistoryRange = "15" | "30" | "90" | "360" | "all0";

const PortfolioItemList: React.FC<Props> = ({
  items,
  refresh,
  currency,
  selectedFolders,
  commission,
  onHistoryMapChange,
  allFolders,
  user_id,
  historyClearRef, // ✅ вот это добавляем
}) => {

  // ✅ Фильтрация по выбранным папкам
  const filteredItems = items.filter((item) =>
    selectedFolders.includes(item.folder || "Основной")
  )
  const [sortOption, setSortOption] = useState("buy_date_desc");
  const exchangeRate = useExchangeRate(currency);
  const [selectedItemRange, setSelectedItemRange] = useState<HistoryRange>("15")
  const [historyMap, setHistoryMap] = useState<HistoryMap>({});
  const [openItemMenu, setOpenItemMenu] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('portfolioViewMode');
      return stored === 'table' ? 'table' : 'grid';
    }
    return 'grid';
  });
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [tableSortKey, setTableSortKey] = useState<string | null>(null);
  const [tableSortOrder, setTableSortOrder] = useState<"asc" | "desc">("desc");
  const handleTableSort = (key: string) => {
    if (tableSortKey === key) {
      setTableSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setTableSortKey(key);
      setTableSortOrder("desc");
    }
  };

  const handleEditSubmit = async (updatedItem: PortfolioItem) => {
    const payload = {
      id: updatedItem.id,
      user_id: user_id, // ← из пропса
      buy_price: updatedItem.buy_price,
      amount: updatedItem.amount,
      buy_date: updatedItem.buy_date,
      folder: updatedItem.folder,
      currency: currency // ← добавить!
    };

    try {
      const res = await fetch("https://api.skinfol.io/item_user/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error?.detail || "Ошибка при обновлении");
      }

      const data = await res.json();
      refresh?.();
      setEditingItem(null);
    } catch (err) {
      console.error("Ошибка редактирования:", err);
    }
  };

  // 👇 функция дублирования
  const handleDuplicate = async (original: PortfolioItem) => {
    try {
      const payload = {
        user_id: user_id,
        hash_name: original.hash_name,
        buy_price: Number(original.buy_price),
        currency: original.currency || "USD",
        buy_date: original.buy_date
          ? new Date(original.buy_date).toISOString()
          : new Date().toISOString(), // 🛠️ Автозаполнение текущей датой
        amount: Number(original.amount),
        folder: original.folder || null,
      };

      await axios.post("https://api.skinfol.io/item_user/itemAdd", payload);

      refresh?.();
    } catch (error) {
      console.error("❌ Ошибка при дублировании элемента:", error);
      if (axios.isAxiosError(error) && error.response?.data) {
        console.error("🪵 Ответ сервера:", error.response.data);
      }
    }
  };

  const sortedTableItems = [...filteredItems].sort((a, b) => {
    const investedA = a.buy_price * a.amount;
    const investedB = b.buy_price * b.amount;
    const profitSteamA = (a.steam_price ?? 0) * a.amount - investedA;
    const profitSteamB = (b.steam_price ?? 0) * b.amount - investedB;
    const profitMarketA = (a.market_price ?? 0) * a.amount - investedA;
    const profitMarketB = (b.market_price ?? 0) * b.amount - investedB;

      const compare = (valA: number | Date | null, valB: number | Date | null) => {
        if (valA === null) return 1;
        if (valB === null) return -1;
        if (valA > valB) return tableSortOrder === "asc" ? 1 : -1;
        if (valA < valB) return tableSortOrder === "asc" ? -1 : 1;
        return 0;
        };

        switch (tableSortKey) {
          case "buy_date":
            return compare(new Date(a.buy_date || 0), new Date(b.buy_date || 0));
          case "amount":
            return compare(a.amount, b.amount);
          case "invested":
            return compare(investedA, investedB);
          case "steam_price":
            return compare(a.steam_price ?? 0, b.steam_price ?? 0);
          case "market_price":
            return compare(a.market_price ?? 0, b.market_price ?? 0);
          case "profit_steam":
            return compare(profitSteamA, profitSteamB);
          case "profit_market":
            return compare(profitMarketA, profitMarketB);
          default:
            return 0;
          }
  });


  const toggleItemSelection = (id: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const sortedItems = [...filteredItems].sort((a, b) => {
    const investedA = a.buy_price * a.amount;
    const investedB = b.buy_price * b.amount;
    const profitSteamA = (a.steam_price ?? 0) * a.amount - investedA;
    const profitSteamB = (b.steam_price ?? 0) * b.amount - investedB;
    const profitMarketA = (a.market_price ?? 0) * a.amount - investedA;
    const profitMarketB = (b.market_price ?? 0) * b.amount - investedB;

    switch (sortOption) {
      case "buy_date_desc":
        return new Date(b.buy_date || 0).getTime() - new Date(a.buy_date || 0).getTime();
      case "buy_date_asc":
        return new Date(a.buy_date || 0).getTime() - new Date(b.buy_date || 0).getTime();
      case "amount_desc":
        return b.amount - a.amount;
      case "amount_asc":
        return a.amount - b.amount;
      case "invested_desc":
        return investedB - investedA;
      case "invested_asc":
        return investedA - investedB;
      case "steam_price_desc":
        return (b.steam_price ?? 0) - (a.steam_price ?? 0);
      case "steam_price_asc":
        return (a.steam_price ?? 0) - (b.steam_price ?? 0);
      case "market_price_desc":
        return (b.market_price ?? 0) - (a.market_price ?? 0);
      case "market_price_asc":
        return (a.market_price ?? 0) - (b.market_price ?? 0);
      case "profit_steam_desc":
        return profitSteamB - profitSteamA;
      case "profit_steam_asc":
        return profitSteamA - profitSteamB;
      case "profit_market_desc":
        return profitMarketB - profitMarketA;
      case "profit_market_asc":
        return profitMarketA - profitMarketB;
      default:
        return 0;
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('portfolioViewMode', viewMode);
    }
  }, [viewMode]);

  const handleDeleteSelected = async () => {
    if (selectedItemIds.length === 0) return;

    try {
      await axios.delete("https://api.skinfol.io/portfolio/itemDelete/", {
        data: { ids: selectedItemIds },
      });

      // 🔄 Удаляем из кэша истории
      selectedItemIds.forEach((id) => {
        historyCache.delete(id);
      });

      // 🔄 Удаляем из локального состояния historyMap
      setHistoryMap((prev) => {
        const updated = { ...prev };
        selectedItemIds.forEach((id) => {
          delete updated[id];
        });
        onHistoryMapChange?.(updated);
        return updated;
      });

      // ✅ Сброс выделения
      setSelectedItemIds([]);

      // 🔁 Обновление данных (через SWR)
      await refresh();
    } catch (error) {
      console.error("❌ Ошибка при удалении:", error);
    }
  };

  // Конвертировать только числа, если есть
  const getConverted = (price?: number | null): string => {
    if (typeof price !== "number" || !exchangeRate) return "—";
    return (price * exchangeRate).toFixed(2);
  };

  const fetchHistory = async (hash_name: string) => {
    const now = Date.now();
    const cached = historyCache.get(hash_name);

    if (cached && now - cached.timestamp < CACHE_TTL) {
      setHistoryMap((prev) => {
        const updated = { ...prev, [hash_name]: cached.data };
        onHistoryMapChange?.(updated);
        return updated;
      });
      return;
    }

    try {
      const res = await axios.get(`https://api.skinfol.io/price-history`, {
        params: { hash_name },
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

      historyCache.set(hash_name, { data: sliced, timestamp: now });

      setHistoryMap((prev) => {
        const existing = prev[hash_name];
        if (
          existing &&
          existing.all0?.length === sliced.all0.length &&
          existing.all0.at(-1)?.date === sliced.all0.at(-1)?.date
        ) {
          return prev;
        }

        const updated = {
          ...prev,
          [hash_name]: sliced,
        };
        onHistoryMapChange?.(updated);
        return updated;
      });
    } catch (error) {
      console.error("Ошибка загрузки истории", error);
    }
  };

  useEffect(() => {
    filteredItems.forEach((item) => {
      if (!historyMap[item.hash_name]) {
        fetchHistory(item.hash_name);
      }
    });
  }, [filteredItems]);

  const currencySymbol = {
    USD: "$",
    RUB: "₽",
    EUR: "€",
  }[currency] || "$"  

  return (
    <div className="w-full">
      <div className="w-full">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-4">

          {/* Слева — переключатель сетка/таблица */}
          <div className="flex justify-between sm:justify-start gap-2">
            <button
              onClick={() => setViewMode(viewMode === "grid" ? "table" : "grid")}
              className="text-[#8707ff] hover:opacity-80 transition"
              title={viewMode === "grid" ? "Таблица" : "Сетка"}
            >
              {viewMode === "grid" ? (
                <List size={20} strokeWidth={2} />
              ) : (
                <LayoutGrid size={20} strokeWidth={2} />
              )}
            </button>
          </div>

          {/* Справа — сортировка и кнопка очистки */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">

            {/* Селект растягивается на мобилке */}
            {viewMode === "grid" && (
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="w-full sm:w-auto bg-[#8707ff]/10 border border-[#8707ff] text-white text-sm px-3 py-1 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8707ff]"
              >
                <option value="buy_date_desc">Дата покупки ↓</option>
                <option value="buy_date_asc">Дата покупки ↑</option>
                <option value="amount_desc">Кол-во ↓</option>
                <option value="amount_asc">Кол-во ↑</option>
                <option value="invested_desc">Инвестировано ↓</option>
                <option value="invested_asc">Инвестировано ↑</option>
                <option value="steam_price_desc">Цена Steam ↓</option>
                <option value="steam_price_asc">Цена Steam ↑</option>
                <option value="market_price_desc">Цена MARKET ↓</option>
                <option value="market_price_asc">Цена MARKET ↑</option>
                <option value="profit_steam_desc">Профит Steam ↓</option>
                <option value="profit_steam_asc">Профит Steam ↑</option>
                <option value="profit_market_desc">Профит MARKET ↓</option>
                <option value="profit_market_asc">Профит MARKET ↑</option>
              </select>
            )}

            <button
              onClick={handleDeleteSelected}
              className="text-[#8707ff] hover:opacity-80 transition self-end sm:self-auto"
              title="Сбросить выбранные папки"
            >
              <Trash2 size={20} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid view */}
      {viewMode === "grid" && (
        <div className="grid gap-4 mt-6 w-full">
          {sortedItems.map((item) => {
            const id = String(item.id);
            const displayName = item.name || item.hash_name;
            const displayImage = item.image || "/placeholder.png";
            const buyDateFormatted = item.buy_date
              ? new Date(item.buy_date).toLocaleDateString("ru-RU")
              : "—";
            const invested = item.buy_price * item.amount;
            const steam_total = typeof item.steam_price === "number" ? item.steam_price * item.amount : null;
            const market_total = typeof item.market_price === "number" ? item.market_price * item.amount : null;
            const profit_steam = steam_total !== null ? (steam_total - invested) : null;
            const profit_market = market_total !== null ? (market_total - invested) : null;
            const itemHistory = historyMap[item.hash_name]?.[selectedItemRange];

            const commissionSteam = commission?.steam_fee ?? 15;
            const commissionCSGO = commission?.csgo_fee ?? 5;
            const buyTotal = item.buy_price * item.amount;
            const steamPriceRaw = typeof item.steam_price === "number" ? item.steam_price : null;
            const marketPriceRaw = typeof item.market_price === "number" ? item.market_price : null;
            const priceSteamNet = steamPriceRaw !== null ? steamPriceRaw * (1 - commissionSteam / 100) : null;
            const priceCSGONet = marketPriceRaw !== null ? marketPriceRaw * (1 - commissionCSGO / 100) : null;
            const profit_steam_comm = priceSteamNet !== null ? priceSteamNet * item.amount - buyTotal : null;
            const profit_market_comm = priceCSGONet !== null ? priceCSGONet * item.amount - buyTotal : null;

            return (
              <div
                key={item.id ?? item.hash_name}
                className="relative bg-[#8707ff]/10 rounded-xl p-4 text-white grid grid-cols-1 md:grid-cols-[64px_1fr] gap-4 items-start w-full max-w-full overflow-x-auto"
              >
                {/* Кнопки управления */}
                <div className="absolute top-2 right-2 z-20 flex items-center gap-2">
                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-pointer group relative"
                  >
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={selectedItemIds.includes(id)}
                      onChange={() => toggleItemSelection(id)}
                    />
                    <div className="w-6 h-6 rounded-lg bg-white/10 border-2 border-purple-500 transition-all duration-300 ease-in-out peer-checked:bg-gradient-to-br from-purple-500 to-pink-500 peer-checked:border-0 peer-checked:rotate-12 relative after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-4 after:h-4 after:opacity-0 after:bg-[url('data:image/svg+xml;base64,...')] after:bg-contain after:bg-no-repeat peer-checked:after:opacity-100 after:transition-opacity after:duration-300 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                  </label>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingItem(item);
                    }}
                    title="Редактировать"
                    className="rounded-full p-1 hover:bg-purple-600/80 transition-colors duration-200"
                  >
                    <Pencil size={18} strokeWidth={2} className="text-white" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicate(item);
                    }}
                    title="Дублировать"
                    className="rounded-full p-1 hover:bg-purple-600/80 transition-colors duration-200"
                  >
                    <Copy size={18} strokeWidth={2} />
                  </button>
                </div>

                {/* Картинка */}
                <Image
                  src={mapToLocalImage(displayImage)}
                  alt={displayName}
                  width={64}
                  height={64}
                  className="rounded-md border border-white/10"
                />

                {/* Информация */}
                <div className="w-full">
                  <div className="text-sm font-medium break-words sm:whitespace-nowrap overflow-hidden text-ellipsis">
                    {displayName}
                  </div>
                  <div className="text-xs opacity-50 mt-1">
                    Куплено: {buyDateFormatted}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-3 text-xs">
                    <div>
                      <div>Цена покупки: <b>{getConverted(item.buy_price)} {currencySymbol}</b></div>
                      <div>Кол-во: <b>{item.amount}</b></div>
                      <div>Инвестировано: <b>{getConverted(invested)} {currencySymbol}</b></div>
                    </div>
                    <div>
                      <div className="mb-2 font-semibold">STEAM MARKET</div>
                      <div>Цена: {getConverted(item.steam_price)} {currencySymbol}</div>
                      <div>Ср. цена: {getConverted(item.steam_avg_price)} {currencySymbol}</div>
                      <div>Цена (все): {steam_total !== null ? getConverted(steam_total) : "—"} {currencySymbol}</div>
                    </div>
                    <div>
                      <div className="mb-2 font-semibold">MARKET CS:GO</div>
                      <div>Цена: {getConverted(item.market_price)} {currencySymbol}</div>
                      <div>Ср. цена: {getConverted(item.market_avg_price)} {currencySymbol}</div>
                      <div>Цена (все): {market_total !== null ? getConverted(market_total) : "—"} {currencySymbol}</div>
                    </div>
                    <div>
                      <div className="mb-2 font-semibold">Профит без комиссии</div>
                      <div>STEAM: {profit_steam !== null ? getConverted(profit_steam) : "—"} {currencySymbol}</div>
                      <div>MARKET: {profit_market !== null ? getConverted(profit_market) : "—"} {currencySymbol}</div>
                    </div>
                    <div>
                      <div className="mb-2 font-semibold">Профит с комиссией</div>
                      <div>STEAM: {profit_steam_comm !== null ? getConverted(profit_steam_comm) : "—"} {currencySymbol}</div>
                      <div>MARKET: {profit_market_comm !== null ? getConverted(profit_market_comm) : "—"} {currencySymbol}</div>
                    </div>
                  </div>
                </div>

                {/* График */}
                {/* 📊 График предмета */}
                <div className="col-span-full w-full mt-4 border border-[#8707ff] rounded-xl p-4 bg-[#8707ff]/10 overflow-x-auto">
                  <div className="flex justify-end mb-4">
                    {/* 📱 Mobile: селектор */}
                    <select
                      value={selectedItemRange}
                      onChange={(e) => setSelectedItemRange(e.target.value as HistoryRange)}
                      className="block sm:hidden px-3 py-2 bg-[#1b1b2f] border border-[#8707ff] text-white text-sm rounded focus:outline-none"
                    >
                      <option value="15">15 дней</option>
                      <option value="30">30 дней</option>
                      <option value="90">90 дней</option>
                      <option value="360">360 дней</option>
                      <option value="all0">всё время</option>
                    </select>

                    {/* 💻 Desktop: радиокнопки */}
                    <div className="hidden sm:flex flex-wrap bg-[#8707ff]/10 rounded-full p-1 gap-2 shadow-inner shadow-black/30 w-fit">
                      {["15", "30", "90", "360", "all0"].map((value) => (
                        <span className="relative" key={value}>
                          <input
                            type="radio"
                            id={`item-range-${value}`}
                            name="item-history-range"
                            value={value}
                            checked={selectedItemRange === value}
                            onChange={() => setSelectedItemRange(value as HistoryRange)}
                            className="hidden"
                          />
                          <label
                            htmlFor={`item-range-${value}`}
                            className={`px-3 py-1 sm:px-4 sm:py-2 rounded-full font-semibold cursor-pointer transition-colors z-10
                              ${selectedItemRange === value ? "text-white" : "text-[#ccc] hover:text-[#8707ff]"}`}
                          >
                            {value === "all0" ? "всё время" : `${value} дней`}
                          </label>
                          {selectedItemRange === value && (
                            <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 h-[2px] w-10 rounded bg-[#8707ff]" />
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-full">
                    {Array.isArray(itemHistory) && itemHistory.length > 0 ? (
                      <PriceChart
                        history={itemHistory}
                        selectedRange={selectedItemRange}
                        amount={item.amount}
                        currency={currency}
                        buyPrice={item.buy_price}
                        buyDate={item.buy_date}
                      />
                    ) : (
                      <div className="text-white/40 text-sm flex items-center justify-center h-full">
                        Нет данных для отображения графика
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );

          })}
          {editingItem && (
            <EditItemModal
              item={editingItem}
              selectedFolder={editingItem.folder || ""}
              availableFolders={allFolders}
              currency={currency} // ✅ передаём текущую валюту
              exchangeRate={exchangeRate} // ✅ курс для пересчёта              
              onClose={() => setEditingItem(null)}
              onSubmit={handleEditSubmit}
            />
          )}
        </div>        
      )}

      {viewMode === "table" && (
        <div className="overflow-x-auto rounded-xl">
          <table className="min-w-[900px] w-full text-xs text-left text-white bg-[#8707ff]/10 border-separate border-spacing-0">
            <thead>
              <tr className="bg-[#8707ff]/20">
                <th className="px-3 py-2 text-center">✓</th>
                <th className="px-3 py-2 text-center">Иконка</th>
                <th className="px-3 py-2 text-center">Название</th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("buy_date")}
                >
                  Дата покупки {tableSortKey === "buy_date" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("amount")}
                >
                  Кол-во {tableSortKey === "amount" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("invested")}
                >
                  Инвестировано {tableSortKey === "invested" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("steam_price")}
                >
                  STEAM MARKET {tableSortKey === "steam_price" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("market_price")}
                >
                  MARKET CS:GO {tableSortKey === "market_price" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("profit_steam")}
                >
                  Профит (без комиссий) {tableSortKey === "profit_steam" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>

                <th
                  className="px-3 py-2 text-center cursor-pointer hover:underline"
                  onClick={() => handleTableSort("profit_market")}
                >
                  Профит (с комиссией) {tableSortKey === "profit_market" && (tableSortOrder === "asc" ? "↑" : "↓")}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTableItems.map((item) => {
                const id = String(item.id);
                const invested = item.buy_price * item.amount;
                const steam_total = typeof item.steam_price === "number" ? item.steam_price * item.amount : null;
                const market_total = typeof item.market_price === "number" ? item.market_price * item.amount : null;
                const profit_steam = steam_total !== null ? steam_total - invested : null;
                const profit_market = market_total !== null ? market_total - invested : null;
                const itemHistory = historyMap[item.hash_name]?.[selectedItemRange];

                const commissionSteam = commission?.steam_fee ?? 15;
                const commissionCSGO = commission?.csgo_fee ?? 5;
                const buyTotal = item.buy_price * item.amount;
                const steamPriceRaw = typeof item.steam_price === "number" ? item.steam_price : null;
                const marketPriceRaw = typeof item.market_price === "number" ? item.market_price : null;
                const priceSteamNet = steamPriceRaw !== null ? steamPriceRaw * (1 - commissionSteam / 100) : null;
                const priceCSGONet = marketPriceRaw !== null ? marketPriceRaw * (1 - commissionCSGO / 100) : null;
                const profit_steam_comm = priceSteamNet !== null ? priceSteamNet * item.amount - buyTotal : null;
                const profit_market_comm = priceCSGONet !== null ? priceCSGONet * item.amount - buyTotal : null;

                return (
                  <tr
                    key={id}
                    className="border-b border-white/5 hover:bg-[#8707ff]/20 transition relative group text-[10px] sm:text-xs"
                  >
                    <td className="px-2 sm:px-3 py-2 text-center align-middle">
                      <label className="relative flex items-center justify-center cursor-pointer group">
                        <input
                          type="checkbox"
                          className="peer sr-only"
                          checked={selectedItemIds.includes(id)}
                          onChange={() => toggleItemSelection(id)}
                        />
                        <div className="w-5 h-5 rounded bg-white/10 border-2 border-purple-500 transition-all duration-300 peer-checked:bg-gradient-to-br from-purple-500 to-pink-500 peer-checked:border-0 peer-checked:rotate-12 after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-3 after:h-3 after:opacity-0 after:bg-[url('data:image/svg+xml;base64,...')] after:bg-contain after:bg-no-repeat peer-checked:after:opacity-100 after:transition-opacity after:duration-300 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
                      </label>
                    </td>

                    <td className="px-2 sm:px-3 py-2 text-center align-middle">
                      <Image
                        src={mapToLocalImage(item.image)}
                        alt={item.name || item.hash_name}
                        width={32}
                        height={32}
                        className="rounded mx-auto"
                      />
                    </td>

                    <td className="px-2 sm:px-3 py-2 text-center break-all max-w-[100px] sm:max-w-[180px]">
                      {item.name || item.hash_name}
                    </td>

                    <td className="px-2 sm:px-3 py-2 text-center">
                      {item.buy_date ? new Date(item.buy_date).toLocaleDateString("ru-RU") : "—"}
                    </td>

                    <td className="px-2 sm:px-3 py-2 text-center">{item.amount}</td>

                    <td className="px-2 sm:px-3 py-2 align-top min-w-[160px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span>Цена покупки</span>
                          <span>{getConverted(item.buy_price)} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Всего</span>
                          <span>{getConverted(invested)} {currencySymbol}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-2 sm:px-3 py-2 align-top min-w-[160px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span>Цена</span>
                          <span>{getConverted(item.steam_price)} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Ср.</span>
                          <span>{getConverted(item.steam_avg_price)} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Все</span>
                          <span>{steam_total !== null ? getConverted(steam_total) : "—"} {currencySymbol}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-2 sm:px-3 py-2 align-top min-w-[160px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span>Цена</span>
                          <span>{getConverted(item.market_price)} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Ср.</span>
                          <span>{getConverted(item.market_avg_price)} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>Все</span>
                          <span>{market_total !== null ? getConverted(market_total) : "—"} {currencySymbol}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-2 sm:px-3 py-2 align-top min-w-[160px]">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span>ㅤ</span>
                          <span>ㅤ</span>
                        </div>                        
                        <div className="flex justify-between text-[10px]">
                          <span>STEAM</span>
                          <span>{profit_steam !== null ? getConverted(profit_steam) : "—"} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>MARKET</span>
                          <span>{profit_market !== null ? getConverted(profit_market) : "—"} {currencySymbol}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-2 sm:px-3 py-2 align-top min-w-[160px] relative">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-[10px]">
                          <span>ㅤ</span>
                          <span>ㅤ</span>
                        </div>                        
                        <div className="flex justify-between text-[10px]">
                          <span>STEAM</span>
                          <span>{profit_steam_comm !== null ? getConverted(profit_steam_comm) : "—"} {currencySymbol}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span>MARKET</span>
                          <span>{profit_market_comm !== null ? getConverted(profit_market_comm) : "—"} {currencySymbol}</span>
                        </div>
                      </div>

                      <div className="absolute top-1 right-1 z-10">
                        <button
                          onClick={() => setOpenItemMenu(openItemMenu === id ? null : id)}
                          className="p-1 text-white/60 hover:text-white"
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openItemMenu === id && (
                          <div className="absolute right-0 mt-2 w-36 rounded bg-zinc-800 shadow-lg z-50 border border-white/10">
                            <button
                              className="w-full px-3 py-2 text-left hover:bg-white/10 text-white"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingItem(item);
                                setOpenItemMenu(null);
                              }}
                            >Редактировать</button>
                            <button
                              className="w-full px-3 py-2 text-left hover:bg-white/10 text-white"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicate(item);
                                setOpenItemMenu(null);
                              }}
                            >Дублировать</button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {editingItem && (
                <EditItemModal
                  item={editingItem}
                  selectedFolder={editingItem.folder || ""}
                  availableFolders={allFolders}
                  currency={currency} // ✅ передаём текущую валюту
                  exchangeRate={exchangeRate} // ✅ курс для пересчёта
                  onClose={() => setEditingItem(null)}
                  onSubmit={handleEditSubmit}
                />
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>    
  )
}

export default PortfolioItemList;