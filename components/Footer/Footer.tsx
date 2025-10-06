// components/Footer.tsx
"use client"

import React from "react"

export default function Footer() {
  return (
    <footer className="w-full bg-[#0f172a] text-white border-t border-white/10 mt-16 pt-20 pb-24 px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 text-sm">
        {/* Логотип и описание */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-[#00ffe3]">skinfol.io</h2>
          <p className="text-white/60 leading-relaxed">
            Powered by Steam.<br />
            Not affiliated with Valve Corp.
          </p>
          <p className="text-xs text-white/40 mt-6">2025 © SKINFOL.IO</p>
        </div>

        {/* Latest Updates */}
        <div>
          <h3 className="text-white/80 font-semibold mb-4">Latest Updates</h3>
          <ul className="space-y-2 text-white/60">
            <li>Austin 2025 Champion</li>
            <li>Masterminds Music Kits</li>
            <li>Shanghai 2024 Stickers</li>
            <li>The Armory</li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-white/80 font-semibold mb-4">Company</h3>
          <ul className="space-y-2 text-white/60">
            <li>API</li>
            <li>Feedback</li>
            <li>Terms of Service</li>
            <li>Privacy Policy</li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-white/80 font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2 text-white/60">
            <li>All CS2 Skins</li>
            <li>All CS2 Cases</li>
            <li>All CS2 Keys</li>
            <li>All CS2 Agents</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}