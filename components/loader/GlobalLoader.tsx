// components/GlobalLoader.tsx

import React from "react"

const GlobalLoader = () => {
  return (
   <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div className="relative">
        <div className="relative flex items-center justify-center w-32 h-32">
          <div
            className="absolute w-full h-full rounded-full border-[3px] border-gray-100/10 border-r-[#8707ff] border-b-[#8707ff] animate-spin"
            style={{ animationDuration: "3s" }}
          ></div>

          <div
            className="absolute w-full h-full rounded-full border-[3px] border-gray-100/10 border-t-[#8707ff] animate-spin"
            style={{ animationDuration: "2s", animationDirection: "reverse" }}
          ></div>
          
          <img
            src="/ico_nobg.webp"
            alt="Skinfol Logo"
            width={128}
            height={128}
            fetchPriority="high" // ✅ корректный camelCase
            className="w-32 h-32 z-10 mt-2"
          />

        </div>

        <div
          className="absolute inset-0 bg-gradient-to-tr from-[#8707ff]/10 via-transparent to-[#8707ff]/5 animate-pulse rounded-full blur-sm"
        ></div>
      </div>
    </div>
  )
}

export default GlobalLoader
