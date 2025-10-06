"use client"

import React, { useState, useEffect, useRef } from "react";

interface AddItemModalProps {
  onClose: () => void;
  selectedFolders: string[];  // ✅ список всех папок пользователя
  folderName?: string;        // ✅ выбранная по умолчанию папка (например, "Основная" или "Инвест")
  onSubmit: (data: {
    item_name: string;
    buy_price: number;
    amount: number;
    currency: string;
    buy_date: string;
    folder: string;
  }) => void;
}

const AddItemModal: React.FC<AddItemModalProps> = ({ onClose, selectedFolders, folderName, onSubmit }) => {
  const [form, setForm] = useState({
    item_name: "",
    buy_price: 0,
    amount: 1,
    currency: "RUB",
    buy_date: new Date().toISOString().slice(0, 10),
    folder: folderName ?? selectedFolders[0] ?? "", // ✅ приоритет folderName
  });

  const [selectedItem, setSelectedItem] = useState<string | null>(null); // Для хранения выбранного предмета
  const [suggestions, setSuggestions] = useState<string[]>([]); // Состояние для предложений
  const [loading, setLoading] = useState(false); // Для отображения загрузки
  const [error, setError] = useState(""); // Для обработки ошибок
  const debounceTimeoutRef = useRef<any>(null);  // Ссылка на таймер
  const lastQueryRef = useRef<string>(""); // Для хранения последнего запроса
  const isRequestInProgress = useRef<boolean>(false); // Для проверки, что запрос уже выполняется
  const lastRequestTimeRef = useRef<number>(0); // Для хранения времени последнего запроса
  const [allNames, setAllNames] = useState<string[]>([]);

  useEffect(() => {
    const loadNames = async () => {
      try {
        const res = await fetch('/search_item/hash_name.json');
        const data = await res.json(); // { hash_name: string[] }
        setAllNames(data.hash_name);
      } catch (error) {
        console.error("Ошибка загрузки локального списка имён:", error);
      }
    };

    loadNames();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (!form.item_name) {
      setSuggestions([]);
      return;
    }

    const input = form.item_name.toLowerCase();
    const filtered = allNames
      .filter((name) => name.toLowerCase().includes(input))
      .slice(0, 10); // ограничим до 20 подсказок

    setSuggestions(filtered);
  }, [form.item_name, allNames]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (submitting) return; // 🔒 защита от двойного клика
    setSubmitting(true);

    onSubmit(form);          // ⬅️ вызываем переданные данные
    setSubmitting(false);    // ✅ сразу снимаем блокировку
    onClose();               // ✅ закрываем модалку
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSelectedItem(suggestion); // Сохраняем выбранный элемент
    setForm((prev) => ({ ...prev, item_name: suggestion })); // Устанавливаем выбранный элемент в поле ввода
    setSuggestions([]); // Очищаем предложения после выбора
  };

  const handleClearSelection = () => {
    setSelectedItem(null); // Сбрасываем выбранный элемент
    setForm((prev) => ({ ...prev, item_name: "" })); // Очищаем поле ввода
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
      <div className="max-w-md w-full bg-gradient-to-r from-blue-800 to-purple-600 rounded-xl shadow-2xl overflow-hidden p-8 space-y-8 animate__animated animate__fadeIn">
        <h2 className="text-center text-4xl font-extrabold text-white">Добавить предмет</h2>
        <p className="text-center text-gray-200">Заполните форму для добавления</p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              placeholder="Название предмета"
              name="item_name"
              autoComplete="off"
              required
              value={selectedItem || form.item_name}  // Показываем выбранный предмет, если он есть
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Название
            </label>

            {/* Выпадающий список предложений */}
            {suggestions.length > 0 && (
              <ul className="absolute w-full mt-1 bg-white text-black rounded-md max-h-40 overflow-y-auto z-10">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={index}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleSelectSuggestion(suggestion)} // При клике сохраняем выбранный предмет
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {selectedItem && (
            <div className="flex justify-between items-center mt-2">
              <span className="text-gray-400">Выбранный предмет: {selectedItem}</span>
              <button
                type="button"
                onClick={handleClearSelection}
                className="text-blue-500 hover:text-blue-700 text-sm"
              >
                Сбросить
              </button>
            </div>
          )}

          <div className="relative">
            <input
              placeholder="Цена покупки"
              name="buy_price"
              type="number"
              step="0.01"
              required
              value={form.buy_price}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Цена покупки
            </label>
          </div>

          <div className="relative">
            <select
              name="currency"
              value={form.currency}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:bg-[#2D2D2D] transition-all duration-200"
            >
              <option value="RUB">₽ RUB</option>
              <option value="USD">$ USD</option>
            </select>
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Валюта
            </label>
          </div>

          <div className="relative">
            <input
              placeholder="Количество"
              name="amount"
              type="number"
              required
              value={form.amount}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Количество
            </label>
          </div>

          <div className="relative">
            <input
              placeholder="Дата покупки"
              name="buy_date"
              type="date"
              required
              value={form.buy_date}
              onChange={handleChange}
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent placeholder-transparent focus:outline-none focus:border-purple-500"
            />
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 peer-focus:text-sm">
              Дата покупки
            </label>
          </div>

          <div className="relative">
            <label className="absolute left-0 -top-3.5 text-gray-500 text-sm transition-all 
              peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 
              peer-placeholder-shown:top-2 peer-focus:-top-3.5 peer-focus:text-purple-500 
              peer-focus:text-sm">
              Портфель
            </label>

            <select
              name="folder"
              value={form.folder}
              onChange={handleChange}
              required
              className="peer h-10 w-full border-b-2 border-gray-300 text-white bg-transparent 
                placeholder-transparent focus:outline-none focus:bg-[#2D2D2D] transition-all duration-200"
            >
              {selectedFolders.map((folderName, index) => {
                const displayName = folderName.trim() === "" ? "Основной" : folderName;
                return (
                  <option key={index} value={folderName}>
                    {displayName}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex justify-between gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2 px-4 bg-gray-800 text-white rounded-md hover:bg-gray-600 transition duration-200"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`w-1/2 py-2 px-4 rounded-md transition duration-200 ${
                submitting
                  ? "bg-gray-600 text-white cursor-not-allowed"
                  : "bg-purple-500 text-white hover:bg-purple-700"
              }`}
            >
              {submitting ? "Добавление..." : "Добавить"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;
