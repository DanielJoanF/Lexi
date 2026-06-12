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
    <div className="bg-gradient-to-br from-secondary/20 to-primary/10 rounded-2xl p-6 shadow-soft">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-textDark text-lg">Ringkasan Teks</h3>
        </div>
        <button
          onClick={handleCopy}
          className="p-2 rounded-xl hover:bg-white/50 transition"
        >
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-textDark/60" />}
        </button>
      </div>
      
      <div className="space-y-3">
        {summary.split('\n').map((point, idx) => (
          point.trim() && (
            <div key={idx} className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              <p className="text-textDark/80 leading-relaxed">{point}</p>
            </div>
          )
        ))}
      </div>
    </div>
  )
}