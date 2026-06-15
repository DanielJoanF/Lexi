// src/components/reader/SummaryCard.jsx - DENGAN TTS YANG BERFUNGSI
'use client'

import { useState } from 'react'
import { Sparkles, BookOpen, Volume2, Square, Check, Copy } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

/**
 * TTS Button Component - Dengan fungsi suara yang benar
 */
function TTSButton({ text, sectionId, onSpeak, isActive }) {
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'
  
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
      aria-label={isActive ? 'Berhenti membaca' : 'Dengarkan'}
    >
      {isActive ? <Square className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
      <span>{isActive ? 'Berhenti' : 'Dengarkan'}</span>
    </button>
  )
}

/**
 * Summary Card Component
 * Menampilkan ringkasan poin-poin penting dan kosakata sulit dari dokumen
 * Dilengkapi dengan fitur Text-to-Speech (TTS)
 */
export default function SummaryCard({ summary = [], difficultWords = [], onSpeak, activeSectionId }) {
  const { settings } = useAccessibility()
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('summary') // 'summary' atau 'words'

  const isHighContrast = settings.theme === 'high-contrast'

  // Salin ringkasan ke clipboard
  const handleCopySummary = () => {
    const summaryText = summary.map((point, i) => `${i + 1}. ${point}`).join('\n')
    navigator.clipboard.writeText(summaryText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Fungsi untuk memutar suara summary
  const speakSummary = (text, sectionId) => {
    if (onSpeak) {
      onSpeak(text, sectionId)
    } else {
      // Fallback jika onSpeak tidak tersedia
      if (window.speechSynthesis) {
        if (activeSectionId === sectionId) {
          window.speechSynthesis.cancel()
        } else {
          window.speechSynthesis.cancel()
          const utterance = new SpeechSynthesisUtterance(text)
          utterance.lang = 'id-ID'
          utterance.rate = settings.ttsSpeed || 0.9
          utterance.onend = () => {}
          window.speechSynthesis.speak(utterance)
        }
      }
    }
  }

  // Warna tab berdasarkan mode
  const tabActiveStyle = isHighContrast
    ? { backgroundColor: '#FFFF00', color: '#000000', borderBottom: '2px solid #FFFF00' }
    : { backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderBottom: '2px solid var(--primary)' }
  
  const tabInactiveStyle = isHighContrast
    ? { color: '#FFFFFF' }
    : { color: 'var(--text-secondary)' }

  // Style untuk legend
  const legendTextStyle = isHighContrast
    ? { color: '#FFFFFF' }
    : { color: 'var(--text-secondary)' }

  return (
    <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--border)]">
        <button
          onClick={() => setActiveTab('summary')}
          className="flex-1 py-3 px-4 text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={activeTab === 'summary' ? tabActiveStyle : tabInactiveStyle}
        >
          <Sparkles className="w-4 h-4" />
          Poin Penting ({summary.length})
        </button>
        
        <button
          onClick={() => setActiveTab('words')}
          className="flex-1 py-3 px-4 text-sm font-medium transition-all flex items-center justify-center gap-2"
          style={activeTab === 'words' ? tabActiveStyle : tabInactiveStyle}
        >
          <BookOpen className="w-4 h-4" />
          Kosakata Sulit ({difficultWords.length})
        </button>
      </div>

      {/* Content Area */}
      <div className="p-5">
        
        {/* Tab: Poin Penting */}
        {activeTab === 'summary' && (
          <>
            <div className="flex justify-end gap-2 mb-3">
              <button
                onClick={handleCopySummary}
                className="p-2 rounded-lg hover:bg-[var(--bg-tertiary)] transition"
                aria-label="Salin ringkasan"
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
                onSpeak={speakSummary}
                isActive={activeSectionId === 'summary'}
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

        {/* Tab: Kosakata Sulit */}
        {activeTab === 'words' && (
          <>
            <div className="flex justify-end mb-3">
              <TTSButton
                text={difficultWords.map(({ word, definition }) => `${word}: ${definition}`).join('. ')}
                sectionId="words"
                onSpeak={speakSummary}
                isActive={activeSectionId === 'words'}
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

      {/* Legend / Keterangan */}
      <div className="px-5 py-3 bg-[var(--bg-tertiary)] border-t border-[var(--border)]">
        <div className="flex flex-wrap gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-yellow-300 border border-yellow-500" />
            <span style={legendTextStyle}>Kata yang sedang dibaca</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-[var(--primary-light)] border-b-2 border-[var(--primary)]" />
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