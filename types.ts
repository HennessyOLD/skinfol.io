// Тип из steam_api_items
export interface SteamAPIItem {
  name_id: string
  market_hash_name: string
  market_name: string
  image?: string
  border_color?: string
  icon_service?: string

  price?: number
  latest?: number
  min_price?: number
  max_price?: number
  avg_price?: number
  median_price?: number
  mean_price?: number
  safe?: number

  safe_24h?: number
  safe_7d?: number
  safe_30d?: number
  safe_90d?: number

  sold_24h?: number
  sold_7d?: number
  sold_30d?: number
  sold_90d?: number
  avg_daily_volume?: number
  popularity: number
  unstable?: boolean
  unstable_reason?: string

  updated_at?: string
  first_seen?: string
}

export interface ShortItemData {
  market_name: string
  market_hash_name?: string
  image?: string
  collection: string
  price_by_condition: {
    [condition: string]: number
  }
  delta_7d: number
  delta_30d: number
  listings: any[]
}

export interface PortfolioItem {
  id?: number
  hash_name: string
  buy_price: number
  buy_price_usd: number
  amount: number
  currency: string

  buy_date: Date
  folder?: string | null

  image?: string
  name?: string

  steam_price: number | null
  steam_avg_price: number | null
  steam_profit: number | null
  steam_profit_avg: number | null

  market_price: number | null
  market_avg_price: number | null
  market_profit: number | null
  market_profit_avg: number | null

  median_avg_prices_15days?: [string, number, number][]
  median_avg_prices_30days?: [string, number, number][]
  median_avg_prices_90days?: [string, number, number][]
  median_avg_prices_360days?: [string, number, number][]
  median_avg_prices_all0days?: [string, number, number][]

  history?: HistoryMap
}

// Тип для истории
export interface HistoryEntry {
  date: string
  price: number
  volume: number
}

export type HistoryMap = {
  "15"?: HistoryEntry[]
  "30"?: HistoryEntry[]
  "90"?: HistoryEntry[]
  "360"?: HistoryEntry[]
  "all0"?: HistoryEntry[]
}

export interface ItemInfoBlock {
  name: string
  description: string
  type: string
  rarity: string
  collection: string
  min_float?: number
  max_float?: number
  case_list?: string[]

  market_hash_name: string
  market_name: string
  image: string
  icon_service?: string
  latest: number

  min_price?: number
  max_price?: number
  avg_price?: number
  mean_price?: number
  median_price?: number

  safe?: number
  safe_24h?: number
  safe_7d?: number
  safe_30d?: number
  safe_90d?: number

  sold_24h?: number
  sold_7d?: number
  sold_30d?: number
  sold_90d?: number

  popularity: number
  market_price: number
  market_avg_price: number
  market_max_price: number
  market_min_price: number

  // История цен
  buy_price: number;
  amount: number;
  buy_date: Date; // Используем тип Date для даты
  median_avg_prices_7days?: [string, number, number][]
  median_avg_prices_30days?: [string, number, number][]
  median_avg_prices_90days?: [string, number, number][]
  median_avg_prices_360days?: [string, number, number][]
  median_avg_prices_all0days?: [string, number, number][]
  median_avg_prices_3650days?: [string, number, number][]  

  // Новый блок
  wear_name?: string // e.g. "Factory New"
  weapon?: string // e.g. "Glock-18"
  inspect_link?: string // steam://rungame...
  market_inspect_link?: string
  background_color?: string
}

export interface CombinedSkinItem {
  // 🌐 CSGOItemLocalized (локализация)
  item_id: string
  language: string
  local_name: string
  description: string
  type: string
  rarity: string
  weapon: string
  collection: string
  min_float: number | null
  max_float: number | null
  image_url: string
  case_list: string[] | null

  // 📊 CSGOMarketAnalyticItem (аналитика)
  market_hash_name: string
  market_price: number
  market_avg_price: number
  market_max_price: number
  market_min_price: number
  popularity: number
  history_json: any // можно заменить на HistoryEntry[] при желании
  market_updated_at: string

  // 🛒 SteamAPIMarketItem (цены Steam API)
  name_id: string
  hash_name: string
  steam_image: string
  border_color: string
  icon_service: string
  steam_updated_at: string | null
  first_seen: string | null

  steam_latest: number | null
  steam_min_price: number | null
  steam_max_price: number | null
  steam_avg_price: number | null
  mean_price: number | null
  median_price: number | null
  safe: number | null

  safe_24h: number | null
  safe_7d: number | null
  safe_30d: number | null
  safe_90d: number | null

  sold_24h: number | null
  sold_7d: number | null
  sold_30d: number | null
  sold_90d: number | null

  avg_daily_volume: number | null

  unstable: boolean
  unstable_reason: string | null
}