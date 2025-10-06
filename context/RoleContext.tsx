"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

// Типы для ролей
type Role = 'admin' | 'user';

// Контекст для роли
const RoleContext = createContext<{
  role: Role;
  setAdminRole: () => void;
  setUserRole: () => void;
}>({
  role: 'user', // По умолчанию роль — пользователь
  setAdminRole: () => {},
  setUserRole: () => {},
});

// Хук для использования роли
export const useRole = () => useContext(RoleContext);

// Провайдер для оборачивания приложения
export const RoleProvider = ({ children }: { children: React.ReactNode }) => {
  const [role, setRole] = useState<Role>('user'); // Начальная роль — пользователь

  useEffect(() => {
    // Получаем STEAMID из памяти (например, из localStorage)
    const steamId = localStorage.getItem('user_id'); // Или другой способ получения

    // Пример проверки для админа (это зависит от того, как ты хочешь хранить/сравнивать STEAMID)
    if (steamId === '76561198412473765') {  // Пример SteamID для админа
      setRole('admin');
    } else {
      setRole('user');
    }
  }, []);

  // Функции для изменения роли
  const setAdminRole = () => setRole('admin');
  const setUserRole = () => setRole('user');

  return (
    <RoleContext.Provider value={{ role, setAdminRole, setUserRole }}>
      {children}
    </RoleContext.Provider>
  );
};
