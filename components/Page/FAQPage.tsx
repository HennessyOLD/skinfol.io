"use client"

import React, { useEffect, useState } from "react"
import nextDynamic from "next/dynamic"

// 🔁 Динамические компоненты
const FAQItem = nextDynamic(() => import("@/components/faq/FAQItem"), { ssr: false })
const Topbar = nextDynamic(() => import("@/components/TOPbars/Topbar"), { ssr: false })
const YandexAd = nextDynamic(() => import("@/components/yandexAD/YandexAd"), { ssr: false })


const leftAdIds = [
  "R-A-16488341-1",
  "R-A-16488341-2",
]
const rightAdIds = [
  "R-A-16488341-16",
  "R-A-16488341-17",
]

export default function FAQPage() {
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null)
  const [user, setUser] = useState<any | null>(null)
  const [language, setLanguage] = useState("RU")
  const [currency, setCurrency] = useState("USD")

  useEffect(() => {
    const savedLang = localStorage.getItem("lang")
    const savedCur = localStorage.getItem("currency")
    if (savedLang) setLanguage(savedLang)
    if (savedCur) setCurrency(savedCur)
  }, [])

  const handleLogin = () => {
    setUser({ username: "SteamUser", avatar: "/steam-avatar.png" })
  }

  const handleLogout = () => {
    setUser(null)
  }

  const faqData = [
    { question: "Для чего нужен проект?", answer: "Наш сайт создан для анализа и отслеживания инвестиций скинов и предметов из игры Counter-Strike 2. Мы собираем, обрабатываем и визуализируем данные с различных маркетплейсов, таких как Steam Market, Market CS:GO и в будщем других. Это позволяет пользователям видеть актуальные цены, историю продаж, спрос и динамику по каждому предмету, чтобы принимать обоснованные решения о покупке или продаже. Благодаря удобным инструментам фильтрации, графикам и системе отслеживания портфеля, вы можете грамотно инвестировать в виртуальные предметы и контролировать свою прибыльность в режиме реального времени." },
    { question: "Как начать использовать SKINFOL.IO?", answer: "Чтобы начать использовать SKINFOL.IO, достаточно зайти на сайт — регистрация не требуется для базовых функций. Вы можете сразу искать интересующие вас скины, просматривать аналитику, сравнивать цены на разных маркетах и изучать историю цен. Если вы хотите получить доступ к расширенным возможностям — таким как создание портфеля, отслеживание своих инвестиций, уведомления о выгодных предложениях и доступ к дополнительным метрикам — вам нужно авторизоваться через STEAM. Это безопасно и занимает всего несколько секунд. После авторизации откроются персонализированные функции, включая синхронизацию вашего портфеля и индивидуальные рекомендации." },
    { question: "Что такое порфтолио и для чего оно нужно?", answer: "Портфолио на SKINFOL.IO — это ваш личный инвестиционный трекер, в котором вы собираете скины, которые приобрели или планируете купить. Оно позволяет в одном месте видеть всю информацию о ваших предметах: текущую цену, разницу с ценой покупки, прибыль или убыток, объёмы продаж, а также динамику цен за 7, 30 и 90 дней. С помощью портфеля вы можете отслеживать эффективность своих инвестиций, анализировать тренды и принимать обоснованные решения о покупке или продаже. Это особенно полезно, если у вас большое количество скинов на разных аккаунтах, и вы хотите контролировать стоимость своего инвентаря в режиме реального времени." },
    { question: "Как создать свое портфоли и добавить туда первый скин?", answer: "Чтобы создать своё портфолио на SKINFOL.IO, сначала авторизуйтесь через STEAM — это нужно для сохранения ваших данных и персонализации. Добавить первый скин в портфель можно двумя способами. Первый — с любой страницы скина: откройте карточку интересующего предмета и нажмите **«Добавить в портфель»**, затем укажите цену покупки, дату, количество и выбрать нужный портфель. Второй способ — прямо из вкладки «Портфолио». Там есть кнопка «Добавить скин», с помощью которой вы можете вручную ввести название предмета, цену покупки, дату покупки, количество и выбрать нужный портфель. После сохранения скин появится в списке вашего портфеля, где вы сможете отслеживать его текущую стоимость, прибыль, изменения за 7/30/90 дней и другую аналитику." },
    { question: "Как связаться с поддержкой задать другие вопросы?", answer: "Если у вас возникли вопросы, предложения или проблемы с работой сайта — вы можете обратиться в нашу поддержку напрямую через встроенный **виджет поддержки**, расположенный в правом нижнем углу страницы. Просто нажмите на иконку чата, напишите свой вопрос, и наша команда ответит вам как можно быстрее. Мы стараемся быть на связи в течение всего дня, включая выходные. Telegram, email и другие каналы пока не используются — всё общение происходит исключительно через этот виджет, чтобы обеспечить быструю и удобную поддержку прямо на сайте." },
  ]

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      {/* Фон и градиент */}
      <div className="fixed inset-0 -z-10">
        <div className="w-full h-full bg-[url('/bg/dust2.jpg')] bg-cover bg-center bg-no-repeat" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1F002D]/75 to-black pointer-events-none" />
      </div>

      {/* Контент и реклама */}
      <div className="flex flex-col 2xl:flex-row justify-center gap-0 2xl:gap-6 px-2 pt-4">
        
        {/* Левая реклама */}
        <div className="hidden 2xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {leftAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>

        {/* Центральная часть */}
        <div className="flex flex-col min-h-screen bg-black/50 w-full -mt-4 px-2 sm:px-4 2xl:max-w-1250 2xl:mx-auto 3xl:max-w-1400 3xl:mx-auto">

          <div className="w-full px-4">
            <Topbar
              user={user}
              handleLogin={handleLogin}
              handleLogout={handleLogout}
              language={language}
              setLanguage={setLanguage}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>

          <div className="min-h-screen flex flex-col items-center py-8 text-white px-4">
            <h1 className="text-3xl font-semibold mb-8">ЧАСТО ЗАДАВАЕМЫЕ ВОПРОСЫ</h1>
            <div className="w-full max-w-3xl space-y-4">
              {faqData.map((item, index) => (
                <FAQItem
                  key={index}
                  index={index}
                  question={item.question}
                  answer={item.answer}
                  isOpen={selectedQuestion === index}
                  onToggle={() => setSelectedQuestion((prev) => (prev === index ? null : index))}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Правая реклама */}
        <div className="hidden xl:flex w-[240px] shrink-0 flex-col gap-4 pt-4">
          {rightAdIds.map((id) => (
            <YandexAd key={id} blockId={id} height="auto" />
          ))}
        </div>
      </div>
    </div>
  )
}