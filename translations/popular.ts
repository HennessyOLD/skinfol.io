export interface PopularTranslations {
  title: string;
  show: string;
  sort: string;
  popular: string;
  price_desc: string;
  price_asc: string;
  avg_price_desc: string;
  avg_price_asc: string;
  date_new: string;
  date_old: string;
  alphabet_asc: string;
  alphabet_desc: string;
  toTable: string;
  toGrid: string;
  loadMore: string;
  loading: string;
  statistics: string;
  price: string;
  avgPrice: string;
  minMax: string;
  minPrice: string;
  maxPrice: string;
  mean: string;
  median: string;
  safe: string;
  volume: string;
  sold24h: string;
  sold7d: string;
  sold30d: string;
  sold90d: string;
  unstable: string;
  noStats: string;
}

export const translations: Record<string, PopularTranslations> = {
  RU: {
    noStats: "Нет данных",
    title: "ПОПУЛЯРНЫЕ ПРЕДМЕТЫ",
    show: "Показывать:",
    sort: "Сортировка:",
    popular: "Популярные предметы",
    price_desc: "Цена ↓",
    price_asc: "Цена ↑",
    avg_price_desc: "Средняя ↓",
    avg_price_asc: "Средняя ↑",
    date_new: "Дата ↑",
    date_old: "Дата ↓",
    alphabet_asc: "Алфавит A → Z",
    alphabet_desc: "Алфавит Z → A",
    toTable: "Таблица",
    toGrid: "Карточки",
    loadMore: "Загрузить ещё",
    loading: "Загрузка...",
    statistics: "Статистика",
    price: "Текущая цена",
    avgPrice: "Средняя цена",
    minMax: "Мин / Макс",
    minPrice: "Мин. цена",
    maxPrice: "Макс. цена",    
    mean: "Среднее",
    median: "Медиана",
    safe: "Безопасная цена",
    volume: "Объём продаж",
    sold24h: "Продано за 24ч",
    sold7d: "Продано за 7д",
    sold30d: "Продано за 30д",
    sold90d: "Продано за 90д",
    unstable: "⚠️ Нестабильный предмет",
  },
  EN: {
    noStats: "No statistics available",
    title: "POPULAR ITEMS",
    show: "Show:",
    sort: "Sort:",
    popular: "Popular items",
    price_desc: "Price ↓",
    price_asc: "Price ↑",
    avg_price_desc: "Average ↓",
    avg_price_asc: "Average ↑",
    date_new: "Date ↑",
    date_old: "Date ↓",
    alphabet_asc: "Alphabet A → Z",
    alphabet_desc: "Alphabet Z → A",
    toTable: "Table",
    toGrid: "Grid",
    loadMore: "Load more items",
    loading: "Loading...",
    statistics: "Statistics",
    price: "Price",
    avgPrice: "Average price",
    minMax: "Min / Max",
    minPrice: "Min. price",
    maxPrice: "Max. price",      
    mean: "Mean",
    median: "Median",
    safe: "Safe price",
    volume: "Volume",
    sold24h: "Sold in 24h",
    sold7d: "Sold in 7d",
    sold30d: "Sold in 30d",
    sold90d: "Sold in 90d",
    unstable: "⚠️ Unstable item",
  },
}