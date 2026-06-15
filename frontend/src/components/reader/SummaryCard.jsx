// components/reader/SummaryCard.jsx - Perbaikan final
'use client'

import { useState } from 'react'
import { Sparkles, BookOpen, Volume2, Square, Check, Copy } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

function TTSButton({ text, sectionId, activeSectionId, onSpeak }) {
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'
  const isActive = activeSectionId === sectionId
  
  const buttonStyle = isActive
    ? { backgroundColor: '#F59E0B', color: 'white' }
    : isHighContrast
      ? { backgroundColor: '#FFFF00', color: '#000000', border: '1px solid #FFFF00' }
      : { backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }
  
  return (
    <button
      onClick={() => onSpeak(text, sectionId)}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 text-xs font-medium"
      style={buttonStyle}
    >
      {isActive ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
      <span>{isActive ? 'Berhenti' : 'Dengarkan'}</span>
    </button>
  )
}

export default function SummaryCard({ summary = [], difficultWords = [], onSpeak, activeSectionId }) {
  const { settings } = useAccessibility()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('summary')

  const isHighContrast = settings.theme === 'high-contrast'

  const handleCopySummary = () => {
    const summaryText = summary.map((point, i) => `${i + 1}. ${point}`).join('\n')
    navigator.clipboard.writeText(summaryText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Tab styles dengan inline style
  const getTabStyle = (isActive) => {
    if (isActive) {
      return isHighContrast
        ? { backgroundColor: '#FFFF00', color: '#000000', borderBottom: '2px solid #FFFF00' }
        : { backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderBottom: '2px solid var(--primary)' }
    }
    return isHighContrast
      ? { color: '#FFFFFF' }
      : { color: 'var(--text-secondary)' }
  }

  // Legend text style - PASTI TERLIHAT
  const legendTextStyle = isHighContrast
    ? { color: '#FFFFFF', fontWeight: 'normal' }
    : { color: 'var(--text-secondary)' }

  return (
    <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--border)]">
        <button
          onClick={() => setActiveTab('summary')}
          className="flex-1 py-3 px-4 text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={getTabStyle(activeTab === 'summary')}
        >
          <Sparkles className="w-4 h-4" />
          Poin Penting ({summary.length})
        </button>
        
        <button
          onClick={() => setActiveTab('words')}
          className="flex-1 py-3 px-4 text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={getTabStyle(activeTab === 'words')}
        >
          <BookOpen className="w-4 h-4" />
          Kosakata Sulit ({difficultWords.length})
        </button>
      </div>

      {/* Content Area */}
      <div className="p-5">
        
        {activeTab === 'summary' && (
          <>
            <div className="flex justify-end gap-2 mb-3">
              <button
                onClick={handleCopySummary}
                className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4 text-[var(--text-muted)]" />
                )}
              </button>
              <TTSButton
                text={summary.map((p, i) => `Poin ${i + 1}. ${p}`).join('. ')}
                sectionId="summary"
                activeSectionId={activeSectionId}
                onSpeak={onSpeak}
              />
            </div>

            {summary.length === 0 ? (
              <div className="text-center py-8">
                <Sparkles className="w-12 h-12 mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
                <p className="text-[var(--text-secondary)] text-sm">
                  Belum ada ringkasan. Klik "Sederhanakan Teks" untuk menghasilkan ringkasan AI.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {summary.map((point, idx) => (
                  <li key={idx} className="flex gap-3 group">
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] text-white text-sm font-bold flex items-center justify-center shadow-sm">
                      {idx + 1}
                    </div>
                    <p className="reader-content text-[var(--text-primary)] leading-relaxed flex-1">
                      {point}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {activeTab === 'words' && (
          <>
            <div className="flex justify-end mb-3">
              <TTSButton
                text={difficultWords.map(({ word, definition }) => `${word}: ${definition}`).join('. ')}
                sectionId="words"
                activeSectionId={activeSectionId}
                onSpeak={onSpeak}
              />
            </div>

            {difficultWords.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="w-12 h-12 mx-auto text-[var(--text-muted)] opacity-50 mb-3" />
                <p className="text-[var(--text-secondary)] text-sm">
                  Tidak ada kata sulit yang terdeteksi dalam dokumen ini.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {difficultWords.map(({ word, definition }, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--primary-light)] border border-[var(--border)] hover:shadow-md transition-all group"
                  >
                    <p className="font-bold text-[var(--primary)] text-base capitalize flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      {word}
                    </p>
                    <p className="reader-content text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
                      {definition}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Legend / Keterangan - DENGAN INLINE STYLE UNTUK TEKS */}
      <div className="px-5 py-3 border-t border-[var(--border)]" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-300 border border-yellow-500" />
            <span style={legendTextStyle}>Kata yang sedang dibaca</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'var(--primary-light)', borderBottom: '2px solid var(--primary)' }} />
            <span style={legendTextStyle}>Kata sulit (klik untuk arti)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)]" />
            <span style={legendTextStyle}>Nomor poin penting</span>
          </div>
        </div>
      </div>
    </div>
  )
}