// src/components/reader/SummaryCard.jsx
'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Copy, Check } from 'lucide-react'
import { generateSummary } from '@/utils/textProcessing'

export default function SummaryCard({ text }) {
  const [summary, setSummary] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (text) {
      setSummary(generateSummary(text))
    }
  }, [text])

  const handleCopy = () => {
    navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 shadow-sm transition-colors">
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <h3 className="font-semibold text-text text-xl">Ringkasan Teks</h3>
        </div>
        <button
          onClick={handleCopy}
          className="p-2 rounded-md hover:bg-primary/10 transition flex items-center gap-2 min-h-touch min-w-touch"
          aria-label={copied ? "Tersalin" : "Salin ringkasan"}
        >
          {copied ? (
            <>
              <Check className="w-5 h-5 text-success" />
              <span className="text-success text-sm font-medium hidden sm:inline">Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="w-5 h-5 text-text/60" />
              <span className="text-text/60 text-sm font-medium hidden sm:inline">Salin</span>
            </>
          )}
        </button>
      </div>
      
      <div className="space-y-4">
        {summary.split('\n').map((point, idx) => {
          const trimmed = point.trim()
          if (!trimmed) return null
          
          // Hapus karakter bullet manual jika ada (karena kita akan beri visual custom)
          const cleanText = trimmed.replace(/^[•-]\s*/, '')
          
          return (
            <div key={idx} className="flex gap-4 items-start">
              <span className="text-primary font-bold text-xl mt-[-2px]" aria-hidden="true">•</span>
              <p className="text-text/90 text-lg leading-relaxed">{cleanText}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}