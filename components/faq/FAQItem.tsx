"use client"

import React from "react"

interface FAQItemProps {
  question: string
  answer: string
  isOpen: boolean
  onToggle: () => void
  index: number
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer, isOpen, onToggle, index }) => {
  return (
    <div className="border-b border-[#8707ff] px-4 sm:px-6 md:px-8">
      <div className="flex items-center justify-between py-3 sm:py-4">
        <h2 className="text-base sm:text-lg md:text-xl font-semibold text-white">
          {question}
        </h2>
        <button
          onClick={onToggle}
          className="text-[#8707ff] hover:text-white transition-transform"
        >
          <svg
            className={`w-5 h-5 transform transition-transform ${
              isOpen ? "rotate-180" : "rotate-0"
            }`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <p className="text-sm sm:text-base text-white/70 mb-4 sm:mb-5 leading-relaxed">
          {answer}
        </p>
      )}
    </div>
  )

}

export default FAQItem
