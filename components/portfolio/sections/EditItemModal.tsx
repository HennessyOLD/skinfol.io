"use client"

import React, { useEffect, useState } from "react"
import type { PortfolioItem } from "@/types"

interface EditItemModalProps {
  item: PortfolioItem;
  selectedFolder: string;
  availableFolders: string[];
  currency: string; // ✅ текущая валюта
  exchangeRate: number; // ✅ курс (например, RUB → USD)
  onClose: () => void;
  onSubmit: (updated: PortfolioItem) => void;
}

const EditItemModal: React.FC<EditItemModalProps> = ({
  item,
  selectedFolder,
  availableFolders,
  currency,
  exchangeRate,
  onClose,
  onSubmit
}) => {
  const [form, setForm] = useState<PortfolioItem>({
    ...item,
    folder: selectedFolder || ""
  })

  const [localCurrency, setLocalCurrency] = useState(currency); // RUB / USD / EUR

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: name === "amount" ? Number(value)
           : name === "buy_price" ? parseFloat(value)
           : value
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
    onClose()
  }

useEffect(() => {
  if (localCurrency !== currency) {
    setForm(prev => ({
      ...prev,
      buy_price: currency === "RUB"
        ? +(prev.buy_price / exchangeRate).toFixed(2)
        : +(prev.buy_price * exchangeRate).toFixed(2)
    }))
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [localCurrency])

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="max-w-md w-full bg-gradient-to-r from-blue-800 to-purple-600 rounded-xl shadow-2xl p-8 space-y-6">
        <h2 className="text-center text-3xl font-bold text-white">Редактировать предмет</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Название (нельзя менять) */}
          <div className="relative">
            <input
              name="item_name"
              value={form.name || form.hash_name}
              disabled
              className="h-10 w-full border-b-2 border-gray-500 text-white bg-transparent opacity-70 cursor-not-allowed"
            />
            <label className="absolute left-0 -top-3.5 text-gray-400 text-sm">
              Название
            </label>
          </div>

          {/* Цена и количество */}
          <div className="flex justify-between gap-3">
            <div className="relative w-1/2">
            <input
                placeholder="Цена"
                name="buy_price"
                type="number"
                step="0.01"
                value={form.buy_price}
                onChange={handleChange}
                className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-400 text-sm peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
                Цена ({localCurrency})
            </label>
            </div>

            <div className="relative w-1/2">
            <select
                value={localCurrency}
                onChange={(e) => setLocalCurrency(e.target.value)}
                className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent focus:outline-none focus:border-purple-500"
            >
                <option value="RUB">RUB</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
            </select>
            <label className="absolute left-0 -top-3.5 text-gray-400 text-sm peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
                Валюта
            </label>
            </div>
          </div>

            <div className="relative">
              <input
                placeholder="Кол-во"
                name="amount"
                type="number"
                value={form.amount}
                onChange={handleChange}
                className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
              />
              <label className="absolute left-0 -top-3.5 text-gray-400 text-sm peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
                Кол-во
              </label>
            </div>

          {/* Дата */}
          <div className="relative">
            <input
              placeholder="Дата покупки"
              name="buy_date"
              type="date"
              value={form.buy_date ? new Date(form.buy_date).toISOString().split("T")[0] : ""}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-400 text-sm peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Дата покупки
            </label>
          </div>

          {/* Папка */}
          <div className="relative">
            <select
              name="folder"
              value={form.folder || ""}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent focus:outline-none focus:bg-[#2D2D2D] transition-all duration-200"
            >
              {availableFolders.map((name, i) => (
                <option key={i} value={name}>{name || "Основной"}</option>
              ))}
            </select>
            <label className="absolute left-0 -top-3.5 text-gray-400 text-sm peer-placeholder-shown:top-2 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Папка
            </label>
          </div>

          <div className="flex justify-between gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2 px-4 bg-gray-800 text-white rounded-md hover:bg-gray-600 transition"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="w-1/2 py-2 px-4 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditItemModal
