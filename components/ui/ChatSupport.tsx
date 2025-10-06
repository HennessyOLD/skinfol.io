"use client"

import React, { useEffect, useRef, useState } from "react"
import axios from "axios"

interface Props {
  user: any
  name: string
  contact: string
  userAvatar?: string
  onClose: () => void
  audioRef: React.RefObject<HTMLAudioElement>
  ticket: any
  messages: any[]
  setMessages: React.Dispatch<React.SetStateAction<any[]>>
  setTicket: React.Dispatch<React.SetStateAction<any>>
}

const adminAvatar = "/chat_support/admin_icon.jpg"

const ChatSupport: React.FC<Props> = ({
  user,
  name,
  contact,
  userAvatar,
  onClose,
  audioRef,
  ticket,
  messages,
  setMessages,
  setTicket,
}) => {
  const [message, setMessage] = useState("")
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

const handleSendMessage = async () => {
  if (!message.trim()) return

  try {
    let currentTicketId = ticket?.id

    // Если тикета нет — создаём
    if (!currentTicketId) {
      const res = await axios.post("https://api.skinfol.io/support/tickets/", {
        steamid: user.steamid,
        username: name,
        contact,
        avatar: user.avatar,
      })
      setTicket(res.data)
      currentTicketId = res.data.id
      localStorage.setItem("support_ticket_id", String(res.data.id))
    }

    // Отправляем сообщение
    await axios.post("https://api.skinfol.io/support/messages", {
      ticket_id: currentTicketId,
      sender: "user",
      text: message.trim(),
    })

    setMessage("")
  } catch (err) {
    console.error("❌ Ошибка при отправке сообщения:", err)
  }
}

  return (
    <div className="support-chat fixed bottom-10 right-10 w-96 rounded-2xl bg-[#371c4b]/90 backdrop-blur shadow-lg border border-white/10">
      <div className="flex flex-col gap-4 p-6 h-[600px] relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-white text-lg font-bold hover:text-gray-300"
        >
          ×
        </button>

        <h2 className="text-white text-base font-semibold">Чат поддержки</h2>

        <div className="flex-1 overflow-auto rounded-lg border border-white/5 bg-[#371c4b]/70 px-4 py-3 scrollbar-thin scrollbar-thumb-[#00ffe3]/70 scrollbar-track-transparent">
          <div className="flex flex-col gap-3">
            {ticket && (
              <div className="text-center mb-1">
                <p className="text-white/60 text-sm">Тикет создан №{ticket.ticket_number}</p>
                <p className="text-white/30 text-xs">
                  {new Date(ticket.created_at).toLocaleString("ru-RU", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}

            {messages.length === 0 ? (
              <div className="flex items-start gap-3">
                <img src={adminAvatar} alt="avatar" className="w-8 h-8 rounded-full" />
                <div className="flex flex-col gap-1 items-start">
                  <span className="text-xs text-white/50">Администратор</span>
                  <div className="text-white bg-white/5 px-3 py-2 rounded-lg text-sm max-w-[85%]">
                    Здравствуйте, {name}. Есть какие-то вопросы?
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 ${
                    msg.sender === "admin" ? "flex-row" : "flex-row-reverse"
                  }`}
                >
                  <img
                    src={msg.sender === "admin" ? adminAvatar : userAvatar}
                    alt="avatar"
                    className="w-8 h-8 rounded-full"
                  />
                  <div
                    className={`flex flex-col gap-1 ${
                      msg.sender === "admin" ? "items-start" : "items-end"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs text-white/50 px-1 w-full whitespace-nowrap">
                      <span className="truncate max-w-[60%]">
                        {msg.sender === "admin" ? "Администратор" : name}
                      </span>
                      <span className="ml-2 text-nowrap">
                        {new Date(msg.timestamp).toLocaleString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div className="text-white bg-white/5 px-3 py-2 rounded-lg text-sm max-w-[85%]">
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            placeholder="Введите сообщение..."
            className="flex-1 px-4 py-3 rounded-lg bg-[#8707ff]/20 text-white placeholder-white/50 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#00ffe3] focus:ring-offset-2 focus:ring-offset-gray-900"
          />
          <button
            onClick={handleSendMessage}
            className="rounded-xl bg-[#8707ff]/20 px-5 py-3 text-sm font-semibold text-white transition duration-200 ease-in-out hover:bg-[#8707ff]/40 hover:shadow-[0_0_12px_#8707ff] focus:outline-none focus:ring-2 focus:ring-[#00ffe3] focus:ring-offset-2 active:scale-95"
          >
            Отправить
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatSupport
