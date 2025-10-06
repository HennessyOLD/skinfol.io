"use client"

import { useState, useEffect } from "react"
import { Plus } from "lucide-react"
import axios from "axios"

interface Props {
  folders: string[]
  setFolders: React.Dispatch<React.SetStateAction<string[]>>
  active: string
  setActive: (name: string) => void
  userId: number
  selectAllMode: boolean
  setSelectAllMode: (value: boolean) => void
}

export default function PortfolioFolders({
  folders,
  setFolders,
  active,
  setActive,
  userId,
  selectAllMode,
  setSelectAllMode,
}: Props) {
  const [newFolderName, setNewFolderName] = useState("")

  useEffect(() => {
    if (!folders.includes("Основной")) {
      setFolders((prev) => ["Основной", ...prev])
      setActive("Основной")
      saveDefaultFolder()
      return
    }

    const savedFolder = localStorage.getItem("activeFolder")
    if (savedFolder && folders.includes(savedFolder)) {
      setActive(savedFolder)
    } else {
      setActive("Основной")
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // ⬅ только при первом рендере

  const handleSelectAll = (checked: boolean) => {
    setSelectAllMode(checked)
    if (checked) {
      setActive("") // убираем активную папку
    } else {
      setActive("Основной")
    }
  }

  const saveDefaultFolder = async () => {
    try {
      const res = await fetch("https://api.skinfol.io/folders?user_id=" + userId)
      const data = await res.json()

      if (data.folders.includes("Основной")) {
        return 
      }

      const createRes = await fetch("https://api.skinfol.io/folders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          title: "Основной",
        }),
      })

      const createData = await createRes.json()

      if (createData.success) {
      } else {
        console.error("Не удалось создать папку 'Основной':", createData)
      }
    } catch (e) {
      console.error("Ошибка при создании папки 'Основной':", e)
    }
  }

  const handleDeleteFolder = async (folderName: string) => {
    try {
      await axios.delete("https://api.skinfol.io/folders/delete", {
        data: { name: folderName, user_id: userId },
      });

      setFolders((prev) => {
        const updated = prev.filter((f) => f !== folderName);
        return updated.length > 0 ? updated : ["Основной"];
      });

      if (active === folderName) {
        setActive("Основной");
        localStorage.setItem("activeFolder", "Основной");
      }

    } catch (error) {
      console.error("Ошибка при удалении папки:", error);
    }
  };

  // Создание новой папки
  const handleAddFolder = async () => {
    const trimmed = newFolderName.trim()
    if (!trimmed || folders.includes(trimmed)) return

    try {
      const res = await fetch("https://api.skinfol.io/folders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          title: trimmed,
        }),
      })

      const data = await res.json()
      if (data.success) {
        setActive(trimmed)
        setFolders((prev) => [...prev, trimmed])
        setNewFolderName("")
      } else {
        console.error("Ошибка:", data)
      }
    } catch (e) {
      console.error("Ошибка при создании папки:", e)
    }
  }

  return (
    <div className="bg-[#8707ff]/10 rounded-xl px-4 sm:px-6 py-2 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">

      {/* Список папок для десктопа */}
      <div className="hidden sm:flex flex-wrap gap-3 sm:gap-5 items-center w-full sm:w-auto">
        {folders.map((name) => (
          <span key={name} className="relative flex items-center gap-1 group pt-1">
            <input
              type="radio"
              id={`folder-${name}`}
              name="folder"
              checked={active === name}
              onChange={() => {
                setActive(name);
                localStorage.setItem("activeFolder", name);
              }}
              className="hidden"
            />
            <label
              htmlFor={`folder-${name}`}
              className={`font-semibold cursor-pointer transition-colors text-sm relative
                ${active === name ? "text-white" : "text-[#ccc] hover:text-[#8707ff]"}`}
            >
              {name.toUpperCase()}
              {active === name && (
                <span className="absolute -bottom-[2px] left-0 h-[2px] w-full bg-[#ff00cc] rounded" />
              )}
            </label>
            {name !== "Основной" && (
              <button
                onClick={() => handleDeleteFolder(name)}
                className="text-[#888] hover:text-red-500 text-xs font-bold leading-none pt-[1px] transition-opacity opacity-0 group-hover:opacity-100"
                title="Удалить папку"
              >
                ×
              </button>
            )}
          </span>
        ))}
      </div>

      {/* Селектор для телефонов */}
      <div className="sm:hidden w-full">
        <select
          value={active}
          onChange={(e) => {
            const name = e.target.value;
            setActive(name);
            localStorage.setItem("activeFolder", name);
          }}
          className="w-full bg-[#1b1b2f] border border-[#8707ff] rounded-md px-3 py-2 text-sm text-white"
        >
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

        {/* Правый блок */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">

          {/* Чекбокс */}
          <label className="relative flex items-center cursor-pointer group w-full sm:w-auto">
            <input
              type="checkbox"
              className="peer sr-only"
              onChange={(e) => handleSelectAll(e.target.checked)}
            />
            <div className="w-4 h-4 shrink-0 rounded-lg bg-white/10 border-2 border-purple-500 transition-all duration-300 ease-in-out peer-checked:bg-gradient-to-br from-purple-500 to-pink-500 peer-checked:border-0 peer-checked:rotate-12 after:content-[''] after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:w-5 after:h-5 after:opacity-0 after:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmZmZmYiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cG9seWxpbmUgcG9pbnRzPSIyMCA2IDkgMTcgNCAxMiI+PC9wb2x5bGluZT48L3N2Zz4=')] after:bg-contain after:bg-no-repeat peer-checked:after:opacity-100 after:transition-opacity after:duration-300 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
            <span className="ml-3 text-sm font-medium text-white">ВЫБРАТЬ ВСЕ</span>
          </label>

          {/* Поле ввода */}
          <div className="relative flex items-center rounded-[10px] border-2 border-[#8707ff] px-3 py-2 w-full sm:w-[250px]">
            <input
              type="text"
              placeholder="Новый портфель"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="flex-grow bg-transparent text-white placeholder-gray-400 text-sm px-2 outline-none"
            />
            <button
              onClick={handleAddFolder}
              className="text-[#8707ff] hover:text-white transition"
              title="Добавить папку"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}