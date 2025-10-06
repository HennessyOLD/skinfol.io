"use client"

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

function AdminChatPage() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [selectedChatUser, setSelectedChatUser] = useState<{ user_name: string; avatar: string } | null>(null);
  const [messages, setMessages] = useState<
    { sender: string; text: string; timestamp?: string }[]
  >([])
  const [status, setStatus] = useState('');
  const [chats, setChats] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastMessageCountRef = useRef(0);
  const currentTicketRef = useRef<string | null>(null);
  const messageCountMapRef = useRef<Record<string, number>>({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    const savedSoundSetting = localStorage.getItem("support_sound_enabled")
    const enabled = savedSoundSetting === "true"
    setSoundEnabled(enabled)
    soundEnabledRef.current = enabled  // <== это важно

    if (typeof window !== 'undefined') {
      audioRef.current = new Audio('/chat_support/notification-sound.mp3');
    }
  }, [])

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev
      localStorage.setItem("support_sound_enabled", String(next))
      return next
    })
  }

  const loadChats = async () => {
    try {
      const res = await axios.get('https://api.skinfol.io/support/tickets/');
      setChats(res.data);
    } catch (error) {
      console.error('Ошибка при загрузке тикетов:', error);
    }
  };

  const handleResolveChat = async () => {
    if (!selectedChat) return;

    try {
      await axios.patch(`https://api.skinfol.io/support/tickets/${selectedChat}`, {
        status: "Закрыт",
      });

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === selectedChat ? { ...chat, status: "Закрыт" } : chat
        )
      );

      setSelectedChat(null);
      setMessages([]);
      setSelectedChatUser(null);
    } catch (err) {
      console.error("❌ Не удалось закрыть тикет:", err);
      alert("Ошибка при закрытии тикета");
    }
  };

  const loadTicket = async (ticketId: string) => {
    try {
      const res = await axios.get(`https://api.skinfol.io/support/tickets/${ticketId}`);
      const loadedMessages = res.data.messages || [];

      if (
        currentTicketRef.current === ticketId &&
        loadedMessages.length > lastMessageCountRef.current
      ) {
        const lastMessage = loadedMessages[loadedMessages.length - 1];
        if (soundEnabledRef.current && lastMessage?.sender === 'user') {
          audioRef.current?.play().catch(() => {});
        }
      }

      lastMessageCountRef.current = loadedMessages.length;
      setMessages(loadedMessages);

      // ⬇️ прокрутка вниз
      setTimeout(scrollToBottom, 100);

      setStatus(res.data.status || 'Ожидает ответа');
    } catch (error) {
      console.error('Ошибка при загрузке тикета:', error);
    }
  };

  const handleChatSelect = (ticketId: string) => {
    setSelectedChat(ticketId);
    currentTicketRef.current = ticketId;

    const chat = chats.find((c) => c.id === ticketId);
    if (chat) {
      setSelectedChatUser({ user_name: chat.user_name, avatar: chat.avatar });
    }

    loadTicket(ticketId);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !selectedChat) return;

    try {
      const res = await axios.post('https://api.skinfol.io/support/messages', {
        ticket_id: selectedChat,
        text: inputValue,
        sender: 'admin',
      });

      await axios.patch(`https://api.skinfol.io/support/tickets/${selectedChat}`, {
        status: "В процессе"
      });

      setStatus("В процессе");
      setMessages((prev) => [...prev, res.data]); // ✅ получаем с timestamp
      setInputValue("");

      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === selectedChat
            ? { ...chat, lastMessage: inputValue }
            : chat
        )
      );

      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Ошибка при отправке сообщения:', error);
    }
  };

  const handleCloseChat = () => {
    setSelectedChat(null);
    currentTicketRef.current = null;
    setMessages([]);
    setInputValue('');
  };

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get('https://api.skinfol.io/support/tickets/');
        const allChats = res.data;

        for (const chat of allChats) {
          const messages = chat.messages || [];
          const lastMessage = messages[messages.length - 1];
          const newCount = messages.length;

          // если мы впервые видим этот чат — просто запоминаем и пропускаем
          if (!(chat.id in messageCountMapRef.current)) {
            messageCountMapRef.current[chat.id] = newCount;
            continue;
          }

          const prevCount = messageCountMapRef.current[chat.id];

          const isNewUserMessage =
            newCount > prevCount &&
            lastMessage?.sender === 'user';

            if (isNewUserMessage && soundEnabledRef.current) {
              audioRef.current?.play().catch(() => {});
            }

          messageCountMapRef.current[chat.id] = newCount;
        }

        setChats(allChats);

        if (selectedChat) {
          const selected = allChats.find((c) => c.id === selectedChat);
          if (selected?.status !== 'Закрыт') {
            loadTicket(selectedChat);
          }
        }
      } catch (err) {
        console.error('Ошибка при обновлении тикетов:', err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedChat]);

  return (
    <div className="flex flex-col md:flex-row p-4 gap-4 md:gap-6 min-h-screen">
      {/* Список чатов */}
      <div className="w-full md:w-1/3 space-y-4 bg-[#1b1b2f] p-4 rounded-xl shadow-xl overflow-y-auto max-h-[calc(100vh-100px)] scrollbar-thin scrollbar-thumb-[#00ffe3]/70 scrollbar-track-transparent">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl md:text-2xl font-semibold text-white">Чаты техподдержки</h1>
          <button
            onClick={toggleSound}
            title={soundEnabled ? "Отключить звук" : "Включить звук"}
            className="text-white text-xl hover:text-[#00ffe3] transition"
          >
            {soundEnabled ? "🔔" : "🔕"}
          </button>
        </div>

        <h2 className="text-white text-lg font-semibold mb-2">Активные</h2>
        {chats.filter((chat) => chat.status !== "Закрыт").length === 0 ? (
          <p className="text-white/50 text-sm">Нет активных чатов</p>
        ) : (
          chats
            .filter((chat) => chat.status !== "Закрыт")
            .map((chat) => (
              <div
                key={chat.id}
                className="flex items-center justify-between p-4 bg-[#8707ff]/10 rounded-xl shadow hover:bg-[#8707ff]/20 cursor-pointer"
                onClick={() => handleChatSelect(chat.id)}
              >
                <div className="overflow-hidden">
                  <h2 className="text-white text-sm font-semibold">{chat.user_name || "Без имени"}</h2>
                  <p className="text-white/50 text-xs">Контакт: {chat.contact || "не указан"}</p>
                  <p className="text-white/50 text-xs">SteamID: {chat.user_id}</p>
                  <p className="text-white/50 text-xs mt-1 line-clamp-1">{chat.lastMessage || ""}</p>
                </div>
                <span
                  className={`ml-2 px-3 py-1 text-xs rounded-full font-semibold border ${
                    chat.status === "Ожидает ответа"
                      ? "bg-yellow-100 text-yellow-900 border-yellow-400"
                      : chat.status === "В процессе"
                      ? "bg-blue-100 text-blue-900 border-blue-400"
                      : "bg-gray-300 text-gray-700 border-gray-500"
                  }`}
                >
                  {chat.status}
                </span>
              </div>
            ))
        )}

        <h2 className="text-white text-lg font-semibold mt-6 mb-2">История обращений</h2>
        {chats.filter((chat) => chat.status === "Закрыт").length === 0 ? (
          <p className="text-white/50 text-sm">Нет завершённых тикетов</p>
        ) : (
          chats
            .filter((chat) => chat.status === "Закрыт")
            .map((chat) => (
              <div
                key={chat.id}
                className="flex items-center justify-between p-4 bg-[#2c2c3e] rounded-xl shadow hover:bg-[#3a3a50] cursor-pointer"
                onClick={() => handleChatSelect(chat.id)}
              >
                <div className="overflow-hidden">
                  <h2 className="text-white text-sm font-semibold">{chat.user_name || "Без имени"}</h2>
                  <p className="text-white/50 text-xs">{chat.lastMessage || ""}</p>
                </div>
                <span className="ml-2 px-3 py-1 text-xs rounded-full font-semibold bg-gray-300 text-gray-700 border border-gray-500">
                  {chat.status}
                </span>
              </div>
            ))
        )}
      </div>

      {/* Окно чата */}
      <div className="w-full md:w-2/3 bg-[#1b1b2f] p-4 rounded-xl shadow-xl">
        {selectedChat ? (
          <>
            <div className="flex flex-col sm:flex-row justify-between gap-2">
              <button
                onClick={handleCloseChat}
                className="text-white bg-[#8707ff]/20 px-4 py-2 rounded-lg hover:bg-[#8707ff]/40"
              >
                Закрыть чат
              </button>
              <button
                onClick={handleResolveChat}
                className="text-white bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Вопрос решён
              </button>
            </div>

            <h2 className="text-xl font-semibold text-white mt-4">Чат с пользователем</h2>

            <div className="bg-[#8707ff]/10 p-4 mt-2 rounded-xl shadow-xl">
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#00ffe3]/70 scrollbar-track-transparent">
                {messages.map((msg, index) => {
                  const isAdmin = msg.sender === "admin"
                  const avatar = isAdmin
                    ? "/chat_support/admin_icon.jpg"
                    : selectedChatUser?.avatar || "/chat_support/user_icon.jpg"

                  const displayName = isAdmin ? "Вы" : selectedChatUser?.user_name || "Пользователь"
                  const time =
                    msg.timestamp &&
                    new Date(msg.timestamp).toLocaleString("ru-RU", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })

                  return (
                    <div
                      key={index}
                      className={`flex items-start gap-3 ${isAdmin ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <img src={avatar} className="w-8 h-8 rounded-full" alt="avatar" />
                      <div
                        className={`flex flex-col gap-1 ${
                          isAdmin ? "items-end" : "items-start"
                        } max-w-[80%]`}
                      >
                        <div className="flex justify-between items-center text-xs text-white/50 px-1 w-full whitespace-nowrap">
                          <span className="truncate max-w-[60%]">{displayName}</span>
                          <span className="ml-2 text-nowrap">{time}</span>
                        </div>
                        <div className="text-white text-sm bg-[#2c2c3e] px-4 py-2 rounded-xl break-words">
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage()
                }}
                className="flex gap-2 mt-4"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Введите сообщение..."
                  className="flex-1 p-2 rounded-lg text-black"
                />
                <button
                  type="submit"
                  className="bg-[#8707ff]/40 px-4 py-2 rounded-lg text-white hover:bg-[#8707ff]/60"
                >
                  Отправить
                </button>
              </form>
            </div>
          </>
        ) : (
          <p className="text-white text-center mt-8">Выберите чат для просмотра сообщений.</p>
        )}
      </div>
    </div>
  )
}

export default AdminChatPage;