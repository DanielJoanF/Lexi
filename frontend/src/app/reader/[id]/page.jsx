'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Sparkles, MessageCircle, ChevronDown, ChevronUp, Play, Pause, Square, Volume2, X, BookOpen, Lightbulb } from 'lucide-react'
import { useChat } from '@/context/ChatContext'
import { useAccessibility } from '@/context/AccessibilityContext'

function TTSControls({ text }) {
  const { settings } = useAccessibility()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isSupported, setIsSupported] = useState(true)
  const utteranceRef = useRef(null)

  useEffect(() => {
    if (!window.speechSynthesis) {
      setIsSupported(false)
    }
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const stopSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      setIsPaused(false)
    }
  }

  const pauseSpeech = () => {
    if (window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }

  const resumeSpeech = () => {
    if (window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
    }
  }

  const startSpeech = () => {
    if (!text || !window.speechSynthesis) {
      console.log('TTS tidak dapat dimulai: teks kosong atau browser tidak support')
      return
    }
    
    stopSpeech()
    
    // Tunggu sebentar agar cancel selesai
    setTimeout(() => {
      const cleanText = text.replace(/[•*_#]/g, '').replace(/\s+/g, ' ').trim()
      
      if (!cleanText) {
        console.log('Teks kosong setelah dibersihkan')
        return
      }
      
      console.log('Memulai TTS, panjang teks:', cleanText.length)
      
      const utterance = new SpeechSynthesisUtterance(cleanText)
      utterance.lang = 'id-ID'
      utterance.rate = settings.ttsSpeed || 0.9
      utterance.pitch = 1.0
      utterance.volume = 1.0
      
      utterance.onstart = () => {
        console.log('TTS dimulai')
        setIsPlaying(true)
        setIsPaused(false)
      }
      
      utterance.onend = () => {
        console.log('TTS selesai')
        setIsPlaying(false)
        setIsPaused(false)
      }
      
      utterance.onerror = (event) => {
        console.error('TTS error:', event)
        setIsPlaying(false)
        setIsPaused(false)
      }
      
      utteranceRef.current = utterance
      window.speechSynthesis.speak(utterance)
    }, 100)
  }

  if (!isSupported) {
    return (
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-red-100 rounded-full shadow-lg border border-red-300 px-4 py-2">
        <p className="text-sm text-red-600">Browser tidak mendukung text-to-speech</p>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--bg-card)] rounded-full shadow-lg border border-[var(--border)] p-1.5 flex items-center gap-1">
      {!isPaused ? (
        <button 
          onClick={startSpeech} 
          disabled={isPlaying} 
          className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
            isPlaying 
              ? 'bg-gray-100 text-gray-400 cursor-default' 
              : 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]'
          }`}
        >
          <Play className="w-5 h-5" />
        </button>
      ) : (
        <button 
          onClick={resumeSpeech} 
          className="w-11 h-11 rounded-full bg-[var(--primary)] text-white flex items-center justify-center hover:bg-[var(--primary-dark)]"
        >
          <Play className="w-5 h-5" />
        </button>
      )}
      
      <button 
        onClick={pauseSpeech} 
        disabled={!isPlaying} 
        className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
          !isPlaying 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
        }`}
      >
        <Pause className="w-5 h-5" />
      </button>
      
      <button 
        onClick={stopSpeech} 
        disabled={!isPlaying && !isPaused} 
        className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
          !isPlaying && !isPaused 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
            : 'bg-red-100 text-red-600 hover:bg-red-200'
        }`}
      >
        <Square className="w-5 h-5" />
      </button>
      
      {(isPlaying || isPaused) && (
        <div className="ml-2 px-3 flex items-center gap-2">
          <Volume2 className={`w-4 h-4 text-[var(--primary)] ${isPlaying ? 'animate-pulse' : ''}`} />
          <span className="text-sm text-[var(--text-secondary)]">
            {isPaused ? 'Dijeda' : 'Membacakan...'}
          </span>
        </div>
      )}
    </div>
  )
}

function WordTooltip({ word, definition, onClose }) {
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'
  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.tooltip-content')) onClose()
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [onClose])

  const tooltipStyle = isHighContrast
    ? { backgroundColor: '#000000', border: '2px solid #FFFF00', color: '#FFFFFF' }
    : { backgroundColor: 'white', color: '#1E293B' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="tooltip-content rounded-2xl max-w-sm w-full p-6 shadow-xl" style={tooltipStyle}>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-[var(--primary)] capitalize flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {word}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <p className="leading-relaxed" style={{ color: isHighContrast ? '#FFFFFF' : '#475569' }}>{definition}</p>
      </div>
    </div>
  )
}

function TextReaderContent({ text, difficultWords = [], isLoading }) {
  const { settings } = useAccessibility()
  const [tooltipWord, setTooltipWord] = useState(null)
  const isHighContrast = settings.theme === 'high-contrast'

  const fontSize = settings.fontSizePercent || 100
  const lineHeight = settings.lineHeight || 1.6

  const difficultWordMap = new Map()
  difficultWords.forEach(({ word, definition }) => {
    difficultWordMap.set(word.toLowerCase(), definition)
  })

  const legendTextStyle = isHighContrast
    ? { color: '#FFFFFF' }
    : { color: '#475569' }

  const renderText = () => {
    if (!text) return null
    
    const paragraphs = text.split(/\n\s*\n/).flatMap(p => p.split('\n')).filter(p => p.trim())
    
    return paragraphs.map((paragraph, idx) => {
      const tokens = paragraph.split(/(\s+)/)
      
      return (
        <p key={idx} className="mb-5" style={{ fontSize: `${fontSize}%`, lineHeight }}>
          {tokens.map((token, tokenIdx) => {
            if (/^\s+$/.test(token)) return <span key={tokenIdx}>{token}</span>
            
            const cleanWord = token.replace(/[.,!?;:""''()\[\]]/g, '').toLowerCase()
            const isDifficult = difficultWordMap.has(cleanWord)
            const definition = isDifficult ? difficultWordMap.get(cleanWord) : null
            
            if (isDifficult) {
              return (
                <button 
                  key={tokenIdx} 
                  onClick={() => setTooltipWord({ word: cleanWord, definition })} 
                  className="difficult-word inline cursor-help border-b-2 border-dotted border-[var(--primary)] bg-[var(--primary-light)] rounded px-0.5"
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
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-[var(--primary-light)] border-t-[var(--primary)] rounded-full animate-spin mb-4" />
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
      {difficultWords.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-5 pb-3 border-b border-[var(--border)]">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-5 h-5 rounded bg-yellow-300 border border-yellow-500" />
            <span style={legendTextStyle}>Kata yang sedang dibaca</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-5 h-5 rounded bg-[var(--primary-light)] border-b-2 border-[var(--primary)]" />
            <span style={legendTextStyle}>Kata sulit (klik untuk arti)</span>
          </div>
        </div>
      )}
      
      <div className="bg-[var(--bg-card)] rounded-2xl p-6 md:p-8 shadow-sm border border-[var(--border)]">
        {renderText()}
      </div>
      
      {tooltipWord && (
        <WordTooltip word={tooltipWord.word} definition={tooltipWord.definition} onClose={() => setTooltipWord(null)} />
      )}
    </div>
  )
}

export default function ReaderPage() {
  const { id } = useParams()
  const router = useRouter()
  const [document, setDocument] = useState(null)
  const [simplifiedText, setSimplifiedText] = useState(null)
  const [summary, setSummary] = useState([])
  const [difficultWords, setDifficultWords] = useState([])
  const [isSimplifying, setIsSimplifying] = useState(false)
  const [showSummary, setShowSummary] = useState(true)
  const { openChat } = useChat()
  const { settings } = useAccessibility()
  const isHighContrast = settings.theme === 'high-contrast'

  useEffect(() => {
    const docs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    const found = docs.find(d => d.id === parseInt(id))
    if (found) {
      setDocument(found)
      if (found.simplifiedText) setSimplifiedText(found.simplifiedText)
      if (found.summary) setSummary(found.summary)
      if (found.difficultWords) setDifficultWords(found.difficultWords)
    } else {
      router.push('/upload')
    }
  }, [id, router])

  const handleSimplify = async () => {
    if (!document?.originalText) return
    setIsSimplifying(true)
    await new Promise(r => setTimeout(r, 2000))
    
    const newSummary = ['Poin penting pertama dari dokumen', 'Poin penting kedua yang perlu diperhatikan', 'Kesimpulan dari isi dokumen']
    const newDifficultWords = [{ word: 'contoh', definition: 'Contoh adalah sesuatu yang dapat dijadikan pola atau acuan' }]
    
    setSimplifiedText(document.originalText + '\n\n[Ini adalah teks yang sudah disederhanakan oleh AI]')
    setSummary(newSummary)
    setDifficultWords(newDifficultWords)
    
    const docs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    const updated = docs.map(d => 
      d.id === parseInt(id) 
        ? { ...d, simplifiedText: document.originalText + '\n\n[Ini adalah teks yang sudah disederhanakan oleh AI]', summary: newSummary, difficultWords: newDifficultWords } 
        : d
    )
    localStorage.setItem('lexi_documents', JSON.stringify(updated))
    setIsSimplifying(false)
  }

  if (!document) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[var(--primary-light)] border-t-[var(--primary)] rounded-full animate-spin" />
      </div>
    )
  }

  const displayText = simplifiedText || document.originalText

  // Style untuk high contrast
  const headerStyle = isHighContrast
    ? { backgroundColor: '#000000', borderBottom: '2px solid #FFFF00' }
    : { backgroundColor: 'white', borderBottom: '1px solid #E2E8F0' }
  
  const buttonStyle = isHighContrast
    ? { backgroundColor: '#FFFF00', color: '#000000', border: '2px solid #FFFF00' }
    : { backgroundColor: '#2563EB', color: 'white' }
  
  const secondaryButtonStyle = isHighContrast
    ? { backgroundColor: '#000000', color: '#FFFF00', border: '2px solid #FFFF00' }
    : { backgroundColor: '#EFF6FF', color: '#2563EB' }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-28">
      <div className="sticky top-0 z-30 px-4 py-3 shadow-sm" style={headerStyle}>
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => router.back()} className="flex items-center gap-2 transition p-2 rounded-xl" style={{ color: isHighContrast ? '#FFFF00' : '#64748B' }}>
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
          
          <h1 className="text-sm font-medium truncate max-w-[150px] sm:max-w-md" style={{ color: isHighContrast ? '#FFFFFF' : '#64748B' }}>{document.fileName}</h1>
          
          <div className="flex gap-2">
            {!simplifiedText && (
              <button onClick={handleSimplify} disabled={isSimplifying} className="px-4 py-2 rounded-xl font-medium transition disabled:opacity-50 flex items-center gap-2 text-sm" style={buttonStyle}>
                <Sparkles className="w-4 h-4" />
                {isSimplifying ? 'Memproses...' : 'Sederhanakan'}
              </button>
            )}
            <button onClick={() => openChat(displayText, document.fileName)} className="px-4 py-2 rounded-xl font-medium transition flex items-center gap-2 text-sm" style={secondaryButtonStyle}>
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Tanya Lexi</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {(summary.length > 0 || difficultWords.length > 0) && (
          <div className="mb-6">
            <button onClick={() => setShowSummary(!showSummary)} className="w-full flex items-center justify-between p-4 bg-[var(--bg-card)] rounded-xl border border-[var(--border)] hover:shadow-md transition">
              <span className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[var(--primary)]" />
                Ringkasan & Kosakata
              </span>
              {showSummary ? <ChevronUp className="w-5 h-5 text-[var(--text-muted)]" /> : <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />}
            </button>
            
            {showSummary && (
              <div className="mt-3 space-y-4">
                {summary.length > 0 && (
                  <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5">
                    <h3 className="font-bold mb-4 text-[var(--primary)] flex items-center gap-2"><Sparkles className="w-4 h-4" /> Poin Penting</h3>
                    <ul className="space-y-3">
                      {summary.map((point, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--primary-light)] text-[var(--primary)] text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                          <span className="text-[var(--text-primary)] leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {difficultWords.length > 0 && (
                  <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-5">
                    <h3 className="font-bold mb-4 text-[var(--primary)] flex items-center gap-2"><BookOpen className="w-4 h-4" /> Kosakata Sulit</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {difficultWords.map(({ word, definition }, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-[var(--primary-light)] border border-[var(--border)]">
                          <p className="font-bold text-[var(--primary)] capitalize text-sm">{word}</p>
                          <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{definition}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <TextReaderContent text={displayText} difficultWords={difficultWords} isLoading={isSimplifying} />
      </div>

      <TTSControls text={displayText} />
    </div>
  )
}