// src/components/reader/SummaryCard.jsx
'use client'

import { useState } from 'react'
import { Sparkles, Copy, Check, BookOpen } from 'lucide-react'

/**
 * SummaryCard — Menampilkan ringkasan dan kata sulit hasil AI Gemini.
 *
 * Props:
 *  - summary: string[]         — poin-poin ringkasan dari Gemini
 *  - difficultWords: {word, definition}[]  — kata sulit + definisi dari Gemini
 */
export default function SummaryCard({ summary = [], difficultWords = [] }) {
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('summary') // 'summary' | 'words'

  const summaryText = summary.join('\n')

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-[var(--color-bg)] rounded-2xl border border-[var(--color-secondary)]/20 shadow-sm overflow-hidden">
      {/* Tab Header */}
      <div className="flex border-b border-[var(--color-secondary)]/20">
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex-1 py-3 px-4 text-sm font-medium transition flex items-center justify-center gap-2 ${
            activeTab === 'summary'
              ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
              : 'text-[var(--color-text)]/60 hover:bg-[var(--color-secondary)]/10'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Ringkasan AI ({summary.length} poin)
        </button>
        {difficultWords.length > 0 && (
          <button
            onClick={() => setActiveTab('words')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition flex items-center justify-center gap-2 ${
              activeTab === 'words'
                ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
                : 'text-[var(--color-text)]/60 hover:bg-[var(--color-secondary)]/10'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Kata Sulit ({difficultWords.length})
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="p-5">
        {activeTab === 'summary' && (
          <>
            <div className="flex justify-end mb-3">
              <button
                onClick={handleCopy}
                className="p-2 rounded-lg hover:bg-[var(--color-secondary)]/10 transition"
                aria-label="Salin ringkasan"
              >
                {copied
                  ? <Check className="w-4 h-4 text-[var(--color-success)]" />
                  : <Copy className="w-4 h-4 text-[var(--color-text)]/50" />
                }
              </button>
            </div>

            {summary.length === 0 ? (
              <p className="text-[var(--color-text)]/50 text-sm text-center py-4">
                Klik "Sederhanakan Teks" untuk mendapatkan ringkasan AI.
              </p>
            ) : (
              <div className="space-y-3">
                {summary.map((point, idx) => (
                  <div key={idx} className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] text-xs font-bold flex items-center justify-center mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-[var(--color-text)]/85 leading-relaxed">{point}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'words' && (
          <div className="space-y-3">
            {difficultWords.map(({ word, definition }, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/10">
                <p className="font-semibold text-[var(--color-primary)] mb-1">{word}</p>
                <p className="text-sm text-[var(--color-text)]/80 leading-relaxed">{definition}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}