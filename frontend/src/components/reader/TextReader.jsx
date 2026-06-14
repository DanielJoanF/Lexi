// src/components/reader/TextReader.jsx - VERSI REVISI
'use client'

import { useState, useRef, useMemo } from 'react'
import TTSControls from './TTSControls'
import WordTooltip from './WordTooltip'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAccessibility } from '@/context/AccessibilityContext'

/**
 * TextReader — Menampilkan teks dengan:
 *  - Highlight kata yang sedang dibaca TTS (langsung di dalam teks)
 *  - Highlight kata sulit dari Gemini AI (bisa diklik untuk definisi)
 *  - Pengaturan tipografi dari AccessibilityContext
 *
 * Props:
 *  - text: string
 *  - isLoading: boolean
 *  - difficultWords: {word: string, definition: string}[]  — dari Gemini API
 */
export default function TextReader({ text, isLoading, difficultWords = [] }) {
  const { settings } = useAccessibility()
  const [currentWord, setCurrentWord] = useState(null)
  const [tooltipWord, setTooltipWord] = useState(null)
  const textRef = useRef(null)

  const isHighContrast = settings.theme === 'high-contrast'

  const textStyle = {
    wordSpacing: '0.16em',
  }

  // Legend text style - PASTI TERLIHAT di semua mode
  const legendTextStyle = isHighContrast
    ? { color: '#FFFFFF' }
    : { color: 'var(--text-secondary)' }

  // Legend background style
  const legendBgStyle = isHighContrast
    ? { backgroundColor: '#1A1A1A', borderBottom: '1px solid #FFFF00' }
    : {}

  // Buat lookup map dari difficultWords untuk pencarian O(1)
  const difficultWordMap = useMemo(() => {
    const map = new Map()
    difficultWords.forEach(({ word, definition }) => {
      map.set(word.toLowerCase(), definition)
    })
    return map
  }, [difficultWords])

  /**
   * Render setiap kata sebagai <span> individual sehingga:
   * 1. Kata yang sedang dibaca TTS bisa di-highlight langsung
   * 2. Kata sulit dari Gemini bisa diklik untuk definisi
   */
  const renderParagraph = (paragraph, paraIdx) => {
    // Split kata tapi pertahankan spasi dan tanda baca
    const tokens = paragraph.split(/(\s+)/)

    return (
      <p key={paraIdx} className="mb-6" style={textStyle}>
        {tokens.map((token, tokenIdx) => {
          // Token spasi — render apa adanya
          if (/^\s+$/.test(token)) {
            return <span key={tokenIdx}>{token}</span>
          }

          // Bersihkan kata dari tanda baca untuk pencocokan
          const cleanWord = token.replace(/[.,!?;:"""''()\[\]]/g, '').toLowerCase()

          const isDifficult = difficultWordMap.has(cleanWord)
          const definition = isDifficult ? difficultWordMap.get(cleanWord) : null

          // Apakah kata ini sedang dibaca TTS?
          const isCurrentTTS = currentWord
            ? cleanWord === currentWord.replace(/[.,!?;:"""''()\[\]]/g, '').toLowerCase()
            : false

          // Bangun className dinamis
          let className = 'transition-colors duration-100 rounded-sm px-0.5 -mx-0.5 '
          if (isCurrentTTS) {
            // Highlight TTS — warna kuning mencolok, mudah dilihat
            className += 'bg-yellow-300 text-black '
          } else if (isDifficult) {
            // Kata sulit — underline dotted biru
            className += 'bg-[var(--primary-light)] underline decoration-dotted underline-offset-2 cursor-help '
          }

          if (isDifficult) {
            return (
              <button
                key={tokenIdx}
                type="button"
                className={`inline ${className}`}
                onClick={() => setTooltipWord({ word: cleanWord, definition })}
                aria-label={`Klik untuk definisi: ${token}`}
              >
                {token}
              </button>
            )
          }

          return (
            <span key={tokenIdx} className={className || undefined}>
              {token}
            </span>
          )
        })}
      </p>
    )
  }

  const renderText = () => {
    if (!text) return null
    const paragraphs = text.split(/\n\s*\n/).flatMap(p => p.split('\n'))
    return paragraphs
      .map(p => p.trim())
      .filter(Boolean)
      .map((paragraph, idx) => renderParagraph(paragraph, idx))
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[var(--text-secondary)] text-center">
          AI sedang menyederhanakan teks...
        </p>
      </div>
    )
  }

  if (!text) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--text-secondary)]">Belum ada teks untuk dibaca</p>
      </div>
    )
  }

  return (
    <div className="relative">
      <TTSControls text={text} onWordBoundary={setCurrentWord} />

      {/* Legend — hanya tampil jika ada kata sulit, dengan inline style untuk visibility */}
      {difficultWords.length > 0 && (
        <div 
          className="flex flex-wrap items-center gap-4 mb-4 p-2 rounded-lg"
          style={legendBgStyle}
        >
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-4 rounded bg-yellow-300 border border-yellow-500" />
            <span className="text-xs" style={legendTextStyle}>Kata yang dibaca</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-4 rounded bg-[var(--primary-light)] border border-dotted border-[var(--primary)]" />
            <span className="text-xs" style={legendTextStyle}>Kata sulit (klik untuk definisi)</span>
          </div>
        </div>
      )}

      <div
        ref={textRef}
        className="reader-content p-6 md:p-8 bg-[var(--bg-card)] rounded-xl shadow-sm border border-[var(--border)]"
        style={{ maxWidth: '75ch', margin: '0 auto' }}
      >
        {renderText()}
      </div>

      {/* Tooltip untuk kata sulit */}
      {tooltipWord && (
        <WordTooltip
          word={tooltipWord.word}
          definition={tooltipWord.definition}
          onClose={() => setTooltipWord(null)}
        />
      )}
    </div>
  )
}