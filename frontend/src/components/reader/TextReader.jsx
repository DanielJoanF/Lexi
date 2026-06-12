// src/components/reader/TextReader.jsx
'use client'

import { useState, useRef } from 'react'
import { useAccessibility } from '@/context/AccessibilityContext'
import TTSControls from './TTSControls'
import WordTooltip from './WordTooltip'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { getWordDefinition } from '@/utils/textProcessing'

export default function TextReader({ text, isLoading }) {
  const { settings, getFontSize } = useAccessibility()
  const [currentWord, setCurrentWord] = useState(null)
  const [tooltipWord, setTooltipWord] = useState(null)
  const textRef = useRef(null)

  const fontSize = getFontSize()
  
  const textStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: settings.lineHeight,
    letterSpacing: `${settings.letterSpacing}em`,
    wordSpacing: '0.16em',
  }

  // Daftar kata sulit (bisa diperluas)
  const difficultWords = [
    'mengimplementasikan', 'bertanggungjawab', 'berkesinambungan', 
    'rekomendasi', 'analisis', 'efektif', 'efisien', 'komprehensif',
    'prioritas', 'strategi', 'evaluasi', 'kolaborasi'
  ]

  const highlightDifficultWords = (paragraph) => {
    if (!paragraph) return paragraph
    
    const parts = []
    let lastIndex = 0
    // Escape special regex characters in words
    const escapedWords = difficultWords.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    const regex = new RegExp(`\\b(${escapedWords.join('|')})\\b`, 'gi')
    
    let match
    while ((match = regex.exec(paragraph)) !== null) {
      if (match.index > lastIndex) {
        parts.push(paragraph.slice(lastIndex, match.index))
      }
      parts.push(
        <button
          key={match.index}
          onClick={() => setTooltipWord({ word: match[0], x: match.index })}
          className="inline bg-[var(--color-primary)]/20 hover:bg-[var(--color-primary)]/30 rounded-sm px-0.5 transition cursor-help underline decoration-dotted underline-offset-2"
          aria-label={`Klik untuk melihat definisi kata ${match[0]}`}
        >
          {match[0]}
        </button>
      )
      lastIndex = match.index + match[0].length
    }
    if (lastIndex < paragraph.length) {
      parts.push(paragraph.slice(lastIndex))
    }
    return parts.length ? parts : paragraph
  }

  const renderText = () => {
    if (!text) return null
    
    // Split into paragraphs (handle double newlines and single newlines)
    const paragraphs = text.split(/\n\s*\n/).flatMap(p => p.split('\n'))
    
    return paragraphs.map((paragraph, idx) => {
      const trimmed = paragraph.trim()
      if (!trimmed) return null
      
      return (
        <p key={idx} className="mb-6" style={textStyle}>
          {highlightDifficultWords(trimmed)}
        </p>
      )
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[var(--color-text)]/70 text-center">
          AI sedang menyederhanakan teks...
        </p>
      </div>
    )
  }

  if (!text) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--color-text)]/70">Belum ada teks untuk dibaca</p>
      </div>
    )
  }

  return (
    <div className="relative">
      <TTSControls 
        text={text}
        onWordBoundary={setCurrentWord}
      />
      
      <div 
        ref={textRef}
        className="p-6 md:p-8 bg-[var(--color-bg)] rounded-lg shadow-soft border border-[var(--color-secondary)]/10"
        style={{ maxWidth: '75ch', margin: '0 auto' }}
      >
        {renderText()}
      </div>

      {currentWord && (
        <div 
          className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-[var(--color-primary)] text-white px-4 py-2 rounded-md text-sm z-40"
          role="status"
          aria-live="polite"
        >
          Membaca: {currentWord}
        </div>
      )}

      {tooltipWord && (
        <WordTooltip 
          word={tooltipWord.word}
          definition={getWordDefinition(tooltipWord.word)}
          onClose={() => setTooltipWord(null)}
        />
      )}
    </div>
  )
}