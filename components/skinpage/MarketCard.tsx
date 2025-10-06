"use client"

import { TrustpilotStars } from "@/components/skinpage/utils/TrustpilotStars"

interface Props {
  title: string
  trustpilotDomain: string
  item: any
  currencySymbol: string
  frontStats: { label: string; value: string | number }[]
  backStats?: { label: string; value: string | number }[]
  marketUrl: string
  backNote?: string
}

export const MarketCard: React.FC<Props> = ({
  title,
  trustpilotDomain,
  item,
  currencySymbol,
  frontStats,
  backStats,
  marketUrl,
  backNote = "Подробная статистика",
}) => {
  return (
    <div className="group relative w-full max-w-[390px] h-[370px] sm:h-[400px] [perspective:1000px]">
      <div className="absolute w-full h-full duration-1000 [transform-style:preserve-3d] group-hover:[transform:rotateX(180deg)]">
        {/* Front */}
        <div className="absolute w-full h-full rounded-xl bg-gradient-to-br from-[#8707ff]/20 to-purple-600/20 p-4 text-white [backface-visibility:hidden]">
          <div className="flex flex-col justify-center items-center h-full text-center max-w-md mx-auto">
            <div className="text-lg sm:text-xl font-bold">{title}</div>
            <hr className="my-2 h-px w-full border-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" />

            {/* Trustpilot */}
            <div className="flex flex-col items-center gap-1 py-2 rounded-lg bg-white/5 shadow-inner w-full">
              <TrustpilotStars domain={trustpilotDomain} />
            </div>

            <hr className="my-2 h-px w-full border-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" />

            {/* Stats */}
            <div className="w-full divide-y divide-white/10 rounded-lg overflow-hidden bg-[#1e293b]/10 text-sm text-white shadow">
              {frontStats.map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center px-4 py-2">
                  <span className="text-white/70">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>

            <hr className="my-2 h-px w-full border-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            <p className="text-xs sm:text-sm opacity-75">{backNote}</p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute w-full h-full rounded-xl bg-gradient-to-br from-[#8707ff]/15 to-purple-600/20 p-4 text-white [transform:rotateX(180deg)] [backface-visibility:hidden]">
          <div className="flex flex-col h-full">
            <div className="text-base sm:text-lg font-bold mb-1">Подробная статистика</div>
            <hr className="my-2 h-px border-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" />

            {backStats ? (
              <div className="divide-y divide-white/10 rounded-lg overflow-y-auto bg-[#1e293b]/10 text-sm text-white shadow scrollbar-thin scrollbar-thumb-[#8707ff]/50 scrollbar-track-transparent max-h-[220px] sm:max-h-[240px] pr-2">
                {backStats.map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center px-4 py-2">
                    <span className="text-white/70">{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm flex-grow flex items-center justify-center text-white/60">
                В разработке
              </div>
            )}

            <hr className="my-2 h-px border-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            <div className="mt-auto flex justify-center">
              <button
                onClick={() => window.open(marketUrl, "_blank")}
                className="px-4 py-1 bg-[#8707ff]/25 hover:bg-[#8707ff]/15 rounded-lg font-semibold text-sm transition-colors"
              >
                Открыть маркет
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}