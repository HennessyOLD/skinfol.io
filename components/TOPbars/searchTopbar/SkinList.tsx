// components/skins/SkinList.tsx
import { CombinedSkinItem } from "@/types"
import Image from "next/image"
import Link from "next/link"

interface Props {
  items: CombinedSkinItem[]
  currency: string
  viewMode: "grid" | "table"
  selectedPlatform: "STEAM MARKET" | "MARKET CS:GO"
  onLoadMore?: () => void
  totalCount?: number
  getConverted: (price: number) => string
}

export default function SkinList({
  items,
  currency,
  viewMode,
  selectedPlatform,
  onLoadMore,
  totalCount,
  getConverted,
}: Props) {
  const currencySymbol = {
    USD: "$",
    RUB: "₽",
    EUR: "€",
  }[currency] || "$"

  return (
    <div className="w-full mt-6">
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => {
            const price = item.steam_latest ?? item.market_price ?? 0
            const img = item.image_url || item.image_url || "/images/cs2.svg"

            return (
              <Link
                key={item.market_hash_name}
                href={`/page/${encodeURIComponent(item.market_hash_name)}`}
                className="relative flex flex-col bg-gradient-to-br from-[#1e0032]/30 to-[#240036]/30 border border-[#8707ff]/20 p-3 rounded-md shadow-sm hover:shadow-[#8707ff]/30 transition cursor-pointer"
              >
                <div className="text-white font-bold text-sm leading-tight mb-3 whitespace-normal break-words">
                  {item.local_name || item.hash_name}
                </div>
                <div className="flex items-center gap-4">
                  <div
                    className="w-28 aspect-square rounded-sm overflow-hidden border-2 flex-shrink-0"
                    style={{ borderColor: item.border_color || "#333" }}
                  >
                    <Image
                      src={img}
                      alt={item.hash_name}
                      width={112}
                      height={112}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="text-white text-sm font-medium grid grid-cols-2 gap-x-4 gap-y-2 leading-tight">
                    <div className="flex flex-col">
                      <span className="opacity-80">Цена:</span>
                      <span>{getConverted(price)} {currencySymbol}</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="opacity-80">Средняя:</span>
                      <span>{getConverted(item.steam_avg_price ?? item.market_avg_price ?? 0)} {currencySymbol}</span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="text-white">📄 Реализация табличного вида</div>
      )}

      {onLoadMore && totalCount && items.length < totalCount && (
        <div className="flex justify-center mt-6">
          <button
            onClick={onLoadMore}
            className="bg-[#8707ff] text-black font-semibold px-6 py-2 rounded hover:brightness-110 active:scale-95 transition"
          >
            Загрузить ещё
          </button>
        </div>
      )}
    </div>
  )
}
