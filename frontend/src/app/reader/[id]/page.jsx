'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  ArrowLeft, Sparkles, MessageCircle, ChevronDown, ChevronUp,
  Play, Pause, Square, Volume2, X, BookOpen, Lightbulb, StopCircle
} from 'lucide-react'
import { useChat } from '@/context/ChatContext'
import { useAccessibility } from '@/context/AccessibilityContext'
import { simplifyText } from '@/services/api'

// ─── Shared TTS Engine (singleton-ish via ref passed down) ──────────────────
function useTTS(ttsSpeed) {
  const [activeSection, setActiveSection] = useState(null) // 'summary' | 'vocab' | 'text' | null
  const [isPaused, setIsPaused]   = useState(false)
  const utteranceRef = useRef(null)

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel()
    setActiveSection(null)
    setIsPaused(false)
    utteranceRef.current = null
  }, [])

  const speak = useCallback((text, sectionId) => {
    if (!window.speechSynthesis || !text) return
    // If already playing the same section → stop
    if (activeSection === sectionId && !isPaused) { stop(); return }
    // Resume if paused on same section
    if (activeSection === sectionId && isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      return
    }
    // Start fresh
    window.speechSynthesis.cancel()
    const clean = text.replace(/[•*_#]/g, '').replace(/\s+/g, ' ').trim()
    const utt = new SpeechSynthesisUtterance(clean)
    utt.lang  = 'id-ID'
    utt.rate  = ttsSpeed || 0.9
    utt.pitch = 1.0
    utt.volume = 1.0
    utt.onend   = () => { setActiveSection(null); setIsPaused(false); utteranceRef.current = null }
    utt.onerror = () => { setActiveSection(null); setIsPaused(false); utteranceRef.current = null }
    utteranceRef.current = utt
    window.speechSynthesis.speak(utt)
    setActiveSection(sectionId)
    setIsPaused(false)
  }, [activeSection, isPaused, stop, ttsSpeed])

  const pause = useCallback((sectionId) => {
    if (activeSection !== sectionId) return
    window.speechSynthesis?.pause()
    setIsPaused(true)
  }, [activeSection])

  // cleanup on unmount
  useEffect(() => () => { window.speechSynthesis?.cancel() }, [])

  return { activeSection, isPaused, speak, pause, stop }
}

// ─── Eye-catching TTS Button ─────────────────────────────────────────────────
function TTSButton({ sectionId, text, tts, label, colorClass }) {
  const isActive  = tts.activeSection === sectionId
  const isPaused  = isActive && tts.isPaused
  const isPlaying = isActive && !tts.isPaused

  const handleClick = () => {
    if (isPlaying) tts.pause(sectionId)
    else tts.speak(text, sectionId)
  }

  const handleStop = (e) => {
    e.stopPropagation()
    tts.stop()
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleClick}
        title={isPlaying ? 'Jeda' : isPaused ? 'Lanjutkan' : `Dengarkan ${label}`}
        className={`
          group relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold
          shadow-md hover:shadow-lg transition-all duration-200 active:scale-95
          ${isActive
            ? `${colorClass} text-white scale-105 ring-2 ring-offset-2 ring-white/50`
            : 'bg-white/80 backdrop-blur-sm border border-white/60 text-gray-600 hover:text-gray-900 hover:bg-white'
          }
        `}
      >
        {/* Animated glow when playing */}
        {isPlaying && (
          <span className={`absolute inset-0 rounded-full ${colorClass} animate-ping opacity-20`} />
        )}

        <span className="relative z-10 flex items-center gap-2">
          {isPlaying ? (
            <>
              {/* Sound wave bars */}
              <span className="flex items-end gap-[2px] h-4">
                {[3, 5, 4, 5, 3].map((h, i) => (
                  <span
                    key={i}
                    className="w-[3px] bg-white rounded-full animate-bounce"
                    style={{ height: `${h * 2}px`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </span>
              <span>Jeda</span>
            </>
          ) : isPaused ? (
            <>
              <Play className="w-4 h-4" />
              <span>Lanjut</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              <span>{label}</span>
            </>
          )}
        </span>
      </button>

      {isActive && (
        <button
          onClick={handleStop}
          title="Berhenti"
          className="w-8 h-8 rounded-full bg-red-100 text-red-500 hover:bg-red-500 hover:text-white
                     flex items-center justify-center transition-all duration-200 shadow-sm"
        >
          <StopCircle className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

// ─── Section Container (with gradient header & TTS) ──────────────────────────
function ContentSection({ title, icon: Icon, sectionId, text, tts, accentClass, gradientClass, children }) {
  const isActive = tts.activeSection === sectionId

  return (
    <div className={`rounded-2xl overflow-hidden shadow-sm border transition-all duration-300
      ${isActive ? 'shadow-lg ring-2 ring-[var(--primary)]/30' : 'border-[var(--border)]'}`}
    >
      {/* Gradient header */}
      <div className={`${gradientClass} px-5 py-3 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
            <Icon className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-bold text-white text-sm">{title}</h3>
        </div>
        <TTSButton sectionId={sectionId} text={text} tts={tts} label="Dengarkan" colorClass={accentClass} />
      </div>

      {/* Body */}
      <div className="bg-[var(--bg-card)] p-5">
        {children}
      </div>
    </div>
  )
}

// ─── Word Tooltip ─────────────────────────────────────────────────────────────
function WordTooltip({ word, definition, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (!e.target.closest('.tooltip-content')) onClose() }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="tooltip-content bg-[var(--bg-card)] rounded-2xl max-w-sm w-full p-6 shadow-xl border border-[var(--border)]">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-[var(--primary)] capitalize flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {word}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-[var(--bg-tertiary)] rounded-lg transition">
            <X className="w-5 h-5 text-[var(--text-muted)]" />
          </button>
        </div>
        <p className="text-[var(--text-secondary)] leading-relaxed">{definition}</p>
      </div>
    </div>
  )
}

// ─── Main Text Reader Content ─────────────────────────────────────────────────
function TextReaderContent({ text, difficultWords = [], isLoading, tts }) {
  const [tooltipWord, setTooltipWord] = useState(null)

  const difficultWordMap = new Map()
  difficultWords.forEach(({ word, definition }) => difficultWordMap.set(word.toLowerCase(), definition))

  const renderText = () => {
    if (!text) return null
    const paragraphs = text.split(/\n\s*\n/).flatMap(p => p.split('\n')).filter(p => p.trim())
    return paragraphs.map((paragraph, idx) => {
      const tokens = paragraph.split(/(\s+)/)
      return (
        <p key={idx} className="mb-5">
          {tokens.map((token, tokenIdx) => {
            if (/^\s+$/.test(token)) return <span key={tokenIdx}>{token}</span>
            const cleanWord = token.replace(/[.,!?;:""''()\[\]]/g, '').toLowerCase()
            const isDifficult = difficultWordMap.has(cleanWord)
            const definition  = isDifficult ? difficultWordMap.get(cleanWord) : null
            if (isDifficult) {
              return (
                <button
                  key={tokenIdx}
                  onClick={() => setTooltipWord({ word: cleanWord, definition })}
                  className="inline cursor-help border-b-2 border-dotted border-[var(--primary)] bg-[var(--primary-light)] rounded px-0.5 transition-colors hover:bg-[var(--primary)] hover:text-white"
                >
                  {token}
                </button>
              )
            }
            return <span key={tokenIdx}>{token}</span>
          })}
        </p>
      )
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-12 h-12 border-4 border-[var(--primary)]/20 border-t-[var(--primary)] rounded-full animate-spin" />
        <p className="text-[var(--text-secondary)]">AI sedang menyederhanakan teks...</p>
      </div>
    )
  }

  if (!text) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--text-secondary)]">Belum ada teks untuk dibaca</p>
      </div>
    )
  }

  return (
    <div>
      {tooltipWord && (
        <WordTooltip word={tooltipWord.word} definition={tooltipWord.definition} onClose={() => setTooltipWord(null)} />
      )}

      <ContentSection
        title="Teks yang Disederhanakan"
        icon={Sparkles}
        sectionId="text"
        text={text}
        tts={tts}
        gradientClass="bg-gradient-to-r from-indigo-500 to-cyan-500"
        accentClass="bg-indigo-600"
      >
        {/* Legend */}
        {difficultWords.length > 0 && (
          <div className="flex flex-wrap gap-4 mb-4 pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <div className="w-4 h-4 rounded bg-[var(--primary-light)] border-b-2 border-dotted border-[var(--primary)]" />
              <span>Kata sulit (klik untuk arti)</span>
            </div>
          </div>
        )}
        <div className="reader-content">
          {renderText()}
        </div>
      </ContentSection>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ReaderPage() {
  const { id }     = useParams()
  const router     = useRouter()
  const { openChat } = useChat()
  const { settings } = useAccessibility()

  const [document,      setDocument]      = useState(null)
  const [simplifiedText, setSimplifiedText] = useState(null)
  const [summary,        setSummary]       = useState([])
  const [difficultWords, setDifficultWords] = useState([])
  const [isSimplifying,  setIsSimplifying] = useState(false)
  const [showSummary,    setShowSummary]   = useState(true)

  const tts = useTTS(settings.ttsSpeed)

  useEffect(() => {
    const docs  = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    const found = docs.find(d => d.id === parseInt(id))
    if (found) {
      setDocument(found)
      if (found.simplifiedText) setSimplifiedText(found.simplifiedText)
      if (found.summary)        setSummary(found.summary)
      if (found.difficultWords) setDifficultWords(found.difficultWords)
    } else {
      router.push('/upload')
    }
  }, [id, router])

  const handleSimplify = async () => {
    if (!document?.originalText) return
    setIsSimplifying(true)
    try {
      const result = await simplifyText(document.originalText, document.fileName)
      
      const newSimplifiedText = result.simplifiedText || ''
      const newSummary = Array.isArray(result.summary) ? result.summary : []
      const newDifficultWords = Array.isArray(result.difficultWords) ? result.difficultWords : []
      
      setSimplifiedText(newSimplifiedText)
      setSummary(newSummary)
      setDifficultWords(newDifficultWords)
      
      const docs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
      const updated = docs.map(d => 
        d.id === parseInt(id) 
          ? { 
              ...d, 
              simplifiedText: newSimplifiedText, 
              summary: newSummary, 
              difficultWords: newDifficultWords 
            } 
          : d
      )
      localStorage.setItem('lexi_documents', JSON.stringify(updated))
    } catch (err) {
      console.error('Gagal menyederhanakan teks:', err)
      alert('Gagal menyederhanakan teks: ' + err.message)
    } finally {
      setIsSimplifying(false)
    }
  }

  if (!document) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[var(--primary)]/20 border-t-[var(--primary)] rounded-full animate-spin" />
      </div>
    )
  }

  const displayText = simplifiedText || document.originalText

  // Build plain-text versions for TTS
  const summaryText  = summary.map((p, i) => `Poin ${i + 1}. ${p}`).join('. ')
  const vocabText    = difficultWords.map(({ word, definition }) => `${word}: ${definition}`).join('. ')

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">

      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-[var(--bg-card)] border-b border-[var(--border)] px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--primary)] transition p-2 rounded-xl">
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Kembali</span>
          </button>

          <h1 className="text-sm font-medium text-[var(--text-muted)] truncate max-w-[150px] sm:max-w-md">{document.fileName}</h1>

          <div className="flex gap-2">
            {!simplifiedText && (
              <button
                onClick={handleSimplify}
                disabled={isSimplifying}
                className="px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white rounded-xl font-medium hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2 text-sm"
              >
                <Sparkles className="w-4 h-4" />
                {isSimplifying ? 'Memproses...' : 'Sederhanakan'}
              </button>
            )}
            <button
              onClick={() => openChat(displayText, document.fileName)}
              className="px-4 py-2 bg-[var(--primary-light)] text-[var(--primary)] rounded-xl font-medium hover:bg-[var(--primary)] hover:text-white transition flex items-center gap-2 text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Tanya Lexi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Now-playing bar */}
      {tts.activeSection && (
        <div className="sticky top-[61px] z-20 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white px-4 py-2">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm font-medium">
              <span className="flex items-end gap-[2px] h-4">
                {[3, 5, 4, 5, 3].map((h, i) => (
                  <span key={i} className="w-[3px] bg-white rounded-full animate-bounce"
                    style={{ height: `${h * 2}px`, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </span>
              <span>
                {tts.isPaused ? 'Dijeda — ' : 'Membacakan — '}
                <span className="opacity-80">
                  {{ summary: 'Poin Penting', vocab: 'Kosakata Sulit', text: 'Teks Disederhanakan' }[tts.activeSection]}
                </span>
              </span>
            </div>
            <button onClick={tts.stop} className="text-white/80 hover:text-white transition text-xs flex items-center gap-1">
              <Square className="w-3 h-3" /> Berhenti
            </button>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">

        {/* Poin Penting */}
        {summary.length > 0 && (
          <ContentSection
            title="Poin Penting"
            icon={Lightbulb}
            sectionId="summary"
            text={summaryText}
            tts={tts}
            gradientClass="bg-gradient-to-r from-amber-400 to-orange-500"
            accentClass="bg-amber-500"
          >
            <button
              onClick={() => setShowSummary(!showSummary)}
              className="flex items-center gap-1 text-xs text-[var(--text-muted)] mb-3 hover:text-[var(--primary)] transition"
            >
              {showSummary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {showSummary ? 'Sembunyikan' : 'Tampilkan'}
            </button>
            {showSummary && (
              <ul className="space-y-3">
                {summary.map((point, idx) => (
                  <li key={idx} className="flex gap-3 group">
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white text-sm font-bold flex items-center justify-center shadow-sm">
                      {idx + 1}
                    </span>
                    <p className="reader-content text-[var(--text-primary)] leading-relaxed flex-1 pt-0.5">{point}</p>
                  </li>
                ))}
              </ul>
            )}
          </ContentSection>
        )}

        {/* Kosakata Sulit */}
        {difficultWords.length > 0 && (
          <ContentSection
            title="Kosakata Sulit"
            icon={BookOpen}
            sectionId="vocab"
            text={vocabText}
            tts={tts}
            gradientClass="bg-gradient-to-r from-emerald-500 to-teal-500"
            accentClass="bg-emerald-600"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {difficultWords.map(({ word, definition }, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border)] hover:shadow-md transition-all group">
                  <p className="font-bold text-[var(--primary)] capitalize flex items-center gap-2 text-sm mb-1">
                    <BookOpen className="w-4 h-4" />
                    {word}
                  </p>
                  <p className="reader-content text-sm text-[var(--text-secondary)] leading-relaxed">{definition}</p>
                </div>
              ))}
            </div>
          </ContentSection>
        )}

        {/* Simplified Text */}
        <TextReaderContent
          text={displayText}
          difficultWords={difficultWords}
          isLoading={isSimplifying}
          tts={tts}
        />
      </div>
    </div>
  )
}