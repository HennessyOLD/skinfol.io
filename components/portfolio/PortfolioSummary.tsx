"use client"

import { PortfolioItem } from "@/types";
import { useExchangeRate } from "@/components/hooks/useExchangeRate";

interface Props {
  items: PortfolioItem[];
  currency: string;
  selectedFolders: string[]
  commission: { steam_fee: number; csgo_fee: number };  
}

export default function PortfolioSummary({ items, currency, selectedFolders, commission }: Props) {
  const exchangeRate = useExchangeRate(currency)

  // ✅ Фильтрация по выбранным папкам
  const filteredItems = items.filter((item) =>
    selectedFolders.includes(item.folder || "Основной")
  )

  const getConverted = (price?: number | null): string => {
    if (typeof price !== "number" || !exchangeRate) return "—"
    return (price * exchangeRate).toFixed(2)
  }

  const currencySymbol = {
    USD: "$",
    RUB: "₽",
    EUR: "€",
  }[currency] || "$"

  const commissionSteam = commission?.steam_fee ?? 15;
  const commissionCSGO = commission?.csgo_fee ?? 5;

  // Общая сумма вложений
  const invested = filteredItems.reduce((sum, i) => sum + i.buy_price * i.amount, 0);

  // Количество предметов
  const totalAmount = filteredItems.reduce((sum, i) => sum + i.amount, 0);

  // Средняя цена покупки
  const avgBuyPrice = totalAmount > 0 ? invested / totalAmount : 0;

  // ===== STEAM MARKET =====

  // Сумма инвестиций только по предметам с ценой на Steam
  const investedSteam = filteredItems.reduce((sum, i) =>
    typeof i.steam_price === "number" ? sum + i.buy_price * i.amount : sum, 0);

  // Общая выручка БЕЗ комиссии
  const steamTotalGross = filteredItems.reduce((sum, i) =>
    typeof i.steam_price === "number" ? sum + i.steam_price * i.amount : sum, 0);

  // Общая выручка С комиссией
  const steamTotalNet = filteredItems.reduce((sum, i) => {
    if (typeof i.steam_price === "number") {
      const net = i.steam_price * (1 - commissionSteam / 100);
      return sum + net * i.amount;
    }
    return sum;
  }, 0);


  // ===== MARKET CS:GO =====

  const investedMarket = filteredItems.reduce((sum, i) =>
    typeof i.market_price === "number" ? sum + i.buy_price * i.amount : sum, 0);

  const marketTotalGross = filteredItems.reduce((sum, i) =>
    typeof i.market_price === "number" ? sum + i.market_price * i.amount : sum, 0);

  const marketTotalNet = filteredItems.reduce((sum, i) => {
    if (typeof i.market_price === "number") {
      const net = i.market_price * (1 - commissionCSGO / 100);
      return sum + net * i.amount;
    }
    return sum;
  }, 0);

  const profitMarketGross = marketTotalGross - invested;
  const profitMarketNet = marketTotalNet - invested;

  const totalMarketItems = filteredItems.reduce((sum, i) =>
    typeof i.market_price === "number" ? sum + i.amount : sum, 0);
  const avgMarketPriceNet = totalMarketItems > 0 ? marketTotalNet / totalMarketItems : 0;

  // Средняя цена продажи (нетто)
  const totalSteamItems = filteredItems.reduce((sum, i) =>
    typeof i.steam_price === "number" ? sum + i.amount : sum, 0);
  const avgSteamPriceNet = totalSteamItems > 0 ? steamTotalNet / totalSteamItems : 0;

  const CommOneMarket = avgMarketPriceNet * (1 - (commissionSteam / 100));
  const CommOneSteam = avgSteamPriceNet * (1 - (commissionSteam / 100));

  const profitOrderAllSteam = CommOneSteam * totalAmount;
  const profitOrderAllMarket = CommOneMarket * totalAmount;

  // Прибыль
  const profitSteamGross = steamTotalGross - invested;
  const profitSteamNet = steamTotalNet - invested;

  const profitSteamComm = profitOrderAllSteam - invested;
  const profitMarketComm = profitOrderAllMarket - invested;

  return (
    <div className="bg-[#8707ff]/10 rounded-xl p-4 sm:p-6 text-white w-full text-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 max-w-[1400px] mx-auto">
      {/* Общая сводка */}
      <div>
        <p className="font-bold mb-1">Общая информация:</p>
        <p>Всего инвестировано: <b>{getConverted(invested)} {currencySymbol}</b></p>
        <p>Закуплено предметов: <b>{totalAmount}</b></p>
        <p>Средняя цена предмета: <b>{getConverted(avgBuyPrice)} {currencySymbol}</b></p>
      </div>

      {/* STEAM MARKET */}
      <div>
        <p className="font-bold mb-1">STEAM MARKET:</p>
        <p className="opacity-0 select-none">заглушка</p>
        <p>Цена всех предметов: <b>{getConverted(steamTotalNet)} {currencySymbol}</b></p>
        <p>Средняя цена предмета: <b>{getConverted(avgSteamPriceNet)} {currencySymbol}</b></p>
      </div>

      {/* MARKET CS:GO */}
      <div>
        <p className="font-bold mb-1">MARKET CS:GO:</p>
        <p className="opacity-0 select-none">заглушка</p>
        <p>Цена всех предметов: <b>{getConverted(marketTotalNet)} {currencySymbol}</b></p>
        <p>Средняя цена предмета: <b>{getConverted(avgMarketPriceNet)} {currencySymbol}</b></p>
      </div>

      {/* Профит без комиссии */}
      <div>
        <p className="font-bold mb-1">Общий профит:</p>
        <p>Без комиссий:</p>
        <p>STEAM MARKET: <b>{getConverted(profitSteamNet)} {currencySymbol}</b></p>
        <p>MARKET CS:GO: <b>{getConverted(profitMarketNet)} {currencySymbol}</b></p>
      </div>

      {/* Профит с комиссией */}
      <div>
        <p className="font-bold mb-1 sm:invisible">заглушка</p>
        <p>С комиссией:</p>
        <p>STEAM MARKET: <b>{getConverted(profitSteamComm)} {currencySymbol}</b></p>
        <p>MARKET CS:GO: <b>{getConverted(profitMarketComm)} {currencySymbol}</b></p>
      </div>
    </div>
  );

}


