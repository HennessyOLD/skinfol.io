"use client"

import React, { useEffect, useRef, useState } from "react";
import PortfolioItemList from "@/components/portfolio/PortfolioItemList";
import PortfolioSummary from "@/components/portfolio/PortfolioSummary";
import PortfolioStatsGraph from "@/components/portfolio/PortfolioStatsGraph";
import PortfolioFolders from "@/components/portfolio/PortfolioFolders";
import AddItemModal from "@/components/portfolio/sections/AddItemModal";
import { PortfolioItem, HistoryMap } from "@/types";
import { Button } from "@/components/portfolio/sections/botton";  // Подключаем кнопку
import axios from "axios";
import { usePortfolioItems } from "@/components/portfolio/hooks/usePortfolioItems"
import GlobalLoader from "../loader/GlobalLoader";

interface PortfolioPageProps {
  currency: string
  }

type HistoryRange = "15" | "30" | "90" | "360" | "all0"  

export default function PortfolioPage({ currency }: PortfolioPageProps) {
  const [folders, setFolders] = useState<string[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>(""); // Текущая активная папка
  const [userId, setUserId] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPortfolioRange, setSelectedPortfolioRange] = useState<HistoryRange>("15")
  const [selectAllMode, setSelectAllMode] = useState(false)
  const selectedFolders = selectAllMode ? folders : [activeFolder]
  const [commission, setCommission] = useState({ steam_fee: 15, csgo_fee: 5 });
  const [historyMap, setHistoryMap] = useState<HistoryMap>({});
  const { items, isLoading, isError, refresh } = usePortfolioItems(userId);
  const historyClearRef = useRef<() => void>();
  
  useEffect(() => {
    const fetchCommission = async () => {
      try {
        const res = await axios.get(`https://api.skinfol.io/commissions`, {
          params: { steamid: userId }, // ✅ используем userId
        });
        setCommission(res.data);
      } catch (err) {
        console.error("Не удалось получить комиссии:", err);
      }
    };

    if (userId) fetchCommission(); // ✅ проверка на userId
  }, [userId]);

  // Загружаем папки
  useEffect(() => {
    const stored = localStorage.getItem("user_id");
    if (stored) {
      const uid = parseInt(stored);
      setUserId(uid);

      fetch(`https://api.skinfol.io/folders?user_id=${uid}`)
        .then((res) => res.json())
        .then((data: { folders: string[] }) => {
          setFolders(data.folders);

          const saved = localStorage.getItem("activeFolder");
          if (saved && data.folders.includes(saved)) {
            setActiveFolder(saved);
          } else {
            setActiveFolder(data.folders[0] || "Основной");
          }
        })
        .catch((err) => console.error("Ошибка при загрузке папок:", err));
    }
  }, []);

  if (userId === null) {
    return <div className="text-white p-4">Загрузка…</div>;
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
      await refresh();        // 🔄 Обновляем предметы в SWR

      // 🧹 Централизованно сбрасываем кэш истории (и setHistoryMap, и historyCache)
      historyClearRef.current?.();
    } catch (err) {
      console.error("Ошибка при добавлении предмета:", err);
    }
  };

  return (
    <section className="flex-1 w-full px-2 sm:px-4 lg:px-6 py-4">
      <PortfolioFolders
        folders={folders}
        setFolders={setFolders}
        active={activeFolder}
        setActive={setActiveFolder}
        userId={userId}
        selectAllMode={selectAllMode}
        setSelectAllMode={setSelectAllMode}
      />

      {/* График и диапазон */}
      {!isLoading && (
      <div className="w-full border border-[#8707ff] rounded-xl p-4 sm:p-6 mt-6 bg-[#8707ff]/10">
        <p className="font-bold text-white text-sm mb-3">Общий график:</p>

        {/* 📱 Селектор для мобильных */}
        <div className="block sm:hidden mb-4">
          <select
            value={selectedPortfolioRange}
            onChange={(e) => setSelectedPortfolioRange(e.target.value as HistoryRange)}
            className="w-full bg-[#8707ff]/20 border border-[#8707ff] text-white rounded-lg px-3 py-2 text-sm"
          >
            <option value="15">15 дней</option>
            <option value="30">30 дней</option>
            <option value="90">90 дней</option>
            <option value="360">360 дней</option>
            <option value="all0">всё время</option>
          </select>
        </div>

        {/* 💻 Радиокнопки для портфеля */}
        <div className="hidden sm:flex justify-end mb-4">
          <div className="relative flex bg-[#8707ff]/10 rounded-full p-1 gap-2 shadow-inner shadow-black/30 w-fit">
            {[
              { label: "15 дней", value: "15" },
              { label: "30 дней", value: "30" },
              { label: "90 дней", value: "90" },
              { label: "360 дней", value: "360" },
              { label: "всё время", value: "all0" },
            ].map((option) => (
              <span className="relative" key={option.value}>
                <input
                  type="radio"
                  id={`portfolio-range-${option.value}`}
                  name="portfolio-history-range"
                  value={option.value}
                  checked={selectedPortfolioRange === option.value}
                  onChange={() => setSelectedPortfolioRange(option.value as HistoryRange)}
                  className="hidden"
                />
                <label
                  htmlFor={`portfolio-range-${option.value}`}
                  className={`px-4 py-2 rounded-full font-semibold cursor-pointer transition-colors z-10
                    ${selectedPortfolioRange === option.value ? "text-white" : "text-[#ccc] hover:text-[#8707ff]"}`}
                >
                  {option.label}
                </label>
                {selectedPortfolioRange === option.value && (
                  <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 h-[2px] w-10 rounded bg-[#8707ff]" />
                )}
              </span>
            ))}
          </div>
        </div>

        {/* 📊 График портфеля */}
        <div className="mt-2">
          <PortfolioStatsGraph
            items={items}
            selectedRange={selectedPortfolioRange}
            currency={currency}
            selectedFolders={selectedFolders}
            historyMap={historyMap}
          />
        </div>
      </div>
      )}

      {/* Сводка */}
      {!isLoading && (
      <div className="mt-6">
        <PortfolioSummary
          items={items}
          currency={currency}
          selectedFolders={selectedFolders}
          commission={commission}
        />
      </div>
      )}
      
      {/* Модалка */}
      {showAddModal && (
        <AddItemModal
          folderName={activeFolder}
          selectedFolders={folders}
          onSubmit={handleAddItemSubmit}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Список или пусто */}
      <div className="mt-6">
        {isLoading ? (
          <div className="flex justify-center mt-20">
            <GlobalLoader />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center">
            <p className="text-white text-sm opacity-60 mt-20">В этом портфеле пока нет предметов.</p>
            <div className="flex justify-center mt-4">
              <Button onAdd={() => setShowAddModal(true)} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="flex justify-center mt-4">
              <Button onAdd={() => setShowAddModal(true)} />
            </div>
            <PortfolioItemList
              items={items}
              refresh={refresh}
              currency={currency}
              selectedFolders={selectedFolders}
              commission={commission}
              onHistoryMapChange={setHistoryMap}
              historyClearRef={historyClearRef}
              allFolders={folders}
              user_id={userId}
            />
          </div>
        )}
      </div>
    </section>
  )
}
