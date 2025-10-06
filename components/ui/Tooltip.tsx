"use client"

import React, { useEffect, useRef, useState } from "react"
import ChatSupport from "@/components/ui/ChatSupport"
import axios from "axios"

const Tooltip: React.FC = () => {
  const [user, setUser] = useState<any>(null)
  const [isChatVisible, setIsChatVisible] = useState(false)
  const [isContactFormVisible, setIsContactFormVisible] = useState(false)
  const [isButtonVisible, setIsButtonVisible] = useState(true)
  const [userAvatar, setUserAvatar] = useState<string | undefined>(undefined)
  const [name, setName] = useState("")
  const [contact, setContact] = useState("")

  const [ticket, setTicket] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const lastCountRef = useRef(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Загрузка пользователя из localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        setUser(parsed)
        setUserAvatar(parsed.avatar)
      } catch {
        setUser(null)
      }
    }
  }, [])

  // Имя и контакт
  useEffect(() => {
    const n = localStorage.getItem("support_name")
    const c = localStorage.getItem("support_contact")
    if (n) setName(n)
    if (c) setContact(c)
  }, [])

  // Восстановление существующего тикета или установка null
  useEffect(() => {
    const restoreTicket = async () => {
      const savedId = localStorage.getItem("support_ticket_id")

      if (!savedId) {
        setTicket(null)
        return
      }

      try {
        const res = await axios.get(`https://api.skinfol.io/support/tickets/${savedId}`)
        const existingTicket = res.data

        if (existingTicket.status === "Закрыт") {
          localStorage.removeItem("support_ticket_id")
          setTicket(null)
        } else {
          setTicket(existingTicket)
        }
      } catch (err) {
        localStorage.removeItem("support_ticket_id")
        setTicket(null)
        console.error("❌ Ошибка при восстановлении тикета:", err)
      }
    }

    restoreTicket()
  }, [])

  // Обновление сообщений + звук
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!ticket?.id) return
      try {
        const res = await axios.get(`https://api.skinfol.io/support/messages?ticket_id=${ticket.id}`)
        const newMessages = res.data

        if (newMessages.length > lastCountRef.current) {
          const lastMsg = newMessages[newMessages.length - 1]
          if (lastMsg?.sender === "admin") {
            audioRef.current?.play().catch(() => {})
          }
          lastCountRef.current = newMessages.length
        }

        setMessages(newMessages)
      } catch (err) {
        console.error("Ошибка при загрузке сообщений:", err)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [ticket?.id])

  // Открытие чата
  const toggleChatVisibility = () => {
    const savedName = localStorage.getItem("support_name")
    const savedContact = localStorage.getItem("support_contact")

    if (savedName && savedContact) {
      setName(savedName)
      setContact(savedContact)
      setIsChatVisible(true)
      setIsContactFormVisible(false)
    } else {
      setIsContactFormVisible(true)
      setIsChatVisible(false)
    }

    setIsButtonVisible(false)
  }

  const handleCloseForm = () => {
    setIsContactFormVisible(false)
    setIsButtonVisible(true)
  }

  const handleCloseChat = () => {
    setIsChatVisible(false)
    setIsButtonVisible(true)
  }

  const handleSubmitContacts = () => {
    if (name && contact) {
      localStorage.setItem("support_name", name)
      localStorage.setItem("support_contact", contact)
      setIsContactFormVisible(false)
      setIsChatVisible(true)
    } else {
      alert("Пожалуйста, введите имя и контактные данные!")
    }
  }

  return (
    <div>
      {isButtonVisible && (
        <div className="relative inline-block group">
          <button
            className="relative px-6 py-3 text-sm font-semibold text-white bg-[#371c4b]/90 rounded-xl hover:text-white focus:outline-none transition-all duration-300 overflow-hidden"
            onClick={toggleChatVisibility}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 blur-xl group-hover:opacity-75 transition-opacity"></div>
            <span className="relative flex items-center gap-2">
              <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" className="w-6 h-6">
                <path
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                ></path>
              </svg>
              ПОДДЕРЖКА
            </span>
          </button>

          {!isContactFormVisible && (
            <div
              className="
                absolute bottom-full mb-3 w-72 transition-all duration-300 ease-out transform
                invisible opacity-0 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 translate-y-2

                sm:left-1/2 sm:-translate-x-1/2
                left-auto right-2 translate-x-0
              "
            >
              <div className="relative p-4 bg-[#371c4b]/90 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-500/20">
                    <svg viewBox="0 0 20 20" fill="#fff" className="w-4 h-4 text-indigo-400">
                      <path
                        clipRule="evenodd"
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-sm font-semibold text-white">Поддержка</h3>
                </div>
                <p className="text-sm text-gray-300">Время работы с 10:00 до 20:00 по МСК.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {isContactFormVisible && (
        <div className="w-80 rounded-2xl bg-[#371c4b]/90 backdrop-blur shadow-lg border border-white/10 mt-4">
          <div className="flex flex-col gap-4 p-6 relative">
            <button
              onClick={handleCloseForm}
              className="absolute top-3 right-3 text-white text-lg font-bold hover:text-gray-300"
            >
              ×
            </button>
            <h2 className="text-white text-base font-semibold">Введите ваши данные для связи:</h2>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Имя"
              className="bg-[#8707ff]/20 text-white placeholder-white/50 w-full rounded-lg px-4 py-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#00ffe3]"
            />
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="@Telegram или Email"
              className="bg-[#8707ff]/20 text-white placeholder-white/50 w-full rounded-lg px-4 py-3 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#00ffe3]"
            />
            <button
              onClick={handleSubmitContacts}
              className="mt-2 inline-block rounded-xl bg-[#8707ff]/20 px-5 py-3 text-sm font-semibold text-white hover:bg-[#8707ff]/40 hover:shadow-[0_0_12px_#8707ff] focus:outline-none focus:ring-2 focus:ring-[#00ffe3]"
            >
              Сохранить
            </button>
          </div>
        </div>
      )}

      {isChatVisible && !isContactFormVisible && (
        <ChatSupport
          user={user}
          name={name}
          contact={contact}
          userAvatar={userAvatar}
          onClose={handleCloseChat}
          audioRef={audioRef}
          ticket={ticket}
          messages={messages}
          setMessages={setMessages}
          setTicket={setTicket}
        />
      )}

      <audio ref={audioRef} src="/chat_support/notification-sound.mp3" preload="auto" />
    </div>
  )
}

export default Tooltip