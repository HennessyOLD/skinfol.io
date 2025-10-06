"use client"

import React, { useEffect, useState } from "react"
import axios from "axios"
import Image from "next/image"

interface InventoryItem {
  id: string
  name: string
  image: string
  price: number
  amount: number
}

interface Props {
  currency: string
  steamid?: string
}

const InventoryPage: React.FC<Props> = ({ currency, steamid }) => {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [error, setError] = useState<string | null>(null)  // Состояние для ошибок
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true)
        const response = await axios.get(`https://api.skinfol.io/inventory?steamid=${steamid}`)
        if (response.data && response.data.length > 0) {
          setItems(response.data)
        } else {
          setError("Инвентарь временно недоступен или скрыт.")  // Ошибка если инвентарь пуст
        }
      } catch (error: any) {
        console.error("Ошибка загрузки инвентаря:", error)
        setError("Ошибка загрузки инвентаря. Попробуйте позже.")  // Ошибка при запросе
      } finally {
        setLoading(false)
      }
    }

    if (steamid) {
      fetchInventory()
    }
  }, [steamid])

  if (loading) {
    return (
      <section className="flex flex-col gap-8 px-6 py-10">
        <p className="text-white/60">Загрузка инвентаря...</p>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-8 px-6 py-10">
      {error ? (
        <p className="text-red-500">{error}</p>  // Выводим ошибку
      ) : items.length === 0 ? (
        <p className="text-white/60">Ваш инвентарь пуст.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-[#1b1b2f] hover:bg-[#8707ff]/20 border border-[#8707ff]/40 rounded-xl p-3 flex flex-col items-center text-center transition"
            >
              <Image
                src={item.image}
                alt={item.name}
                width={128}
                height={128}
                className="rounded"
              />
              <p className="mt-2 text-white text-sm font-medium">{item.name}</p>
              <p className="text-[#00ffe3] text-xs mt-1">{item.price.toFixed(2)} ₽</p>
              <p className="text-white/50 text-xs">x{item.amount}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default InventoryPage
