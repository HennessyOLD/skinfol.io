/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",    // если используешь App Router
    "./pages/**/*.{js,ts,jsx,tsx}",  // если Page Router
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'max-xl': { max: '1399px' }, // 👈 кастомный брейкпоинт
        '3xl': '1800px',
      },
      maxWidth: {
        '1400': '1400px',
        '1250': '1250px',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite', // 👈 кастомная анимация
      },
    },
  },
  plugins: [require('tailwind-scrollbar')],
}
