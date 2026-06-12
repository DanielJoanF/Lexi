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
          className="inline bg-warning/20 hover:bg-warning/40 rounded-sm px-1 py-0.5 transition cursor-help underline decoration-dotted underline-offset-4"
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
        <p key={idx} className="mb-8" style={textStyle}>
          {highlightDifficultWords(trimmed)}
        </p>
      )
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-text/70 text-center">
          AI sedang menyederhanakan teks...
        </p>
      </div>
    )
  }

  if (!text) {
    return (
      <div className="text-center py-16">
        <p className="text-text/70">Belum ada teks untuk dibaca</p>
      </div>
    )
  }

  return (
    <div className="relative mt-8">
      <TTSControls 
        text={text}
        onWordBoundary={setCurrentWord}
      />
      
      <div 
        ref={textRef}
        className="px-6 py-8 md:px-12 md:py-16 bg-white rounded-2xl shadow-soft"
      >
        {renderText()}
      </div>

      {currentWord && (
        <div 
          className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-full shadow-lg text-lg font-medium z-40 transition-all"
          role="status"
          aria-live="polite"
        >
          {currentWord}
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