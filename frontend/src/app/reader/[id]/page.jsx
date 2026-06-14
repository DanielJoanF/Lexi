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
  const utteranceRef = useRef(null)
  const charOffsetRef = useRef(0)
  const isCancelingSilently = useRef(false)

  // Efek untuk memantau perubahan kecepatan saat sedang memutar
  useEffect(() => {
    if (isPlaying && utteranceRef.current) {
      if (utteranceRef.current.rate !== (settings.ttsSpeed || 0.9)) {
        isCancelingSilently.current = true
        window.speechSynthesis.cancel()
        
        setTimeout(() => {
          isCancelingSilently.current = false
          startSpeech(true) // start with resume flag
        }, 50)
      }
    }
  }, [settings.ttsSpeed, isPlaying])

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const stopSpeech = () => {
    if (window.speechSynthesis) {
      charOffsetRef.current = 0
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

  const startSpeech = (isResume = false) => {
    if (!text || !window.speechSynthesis) return
    
    if (!isResume) {
      charOffsetRef.current = 0
      window.speechSynthesis.cancel()
    }
    
    const cleanText = text.replace(/[•*_]/g, '').replace(/\s+/g, ' ')
    const textToRead = cleanText.substring(charOffsetRef.current)
    
    if (!textToRead.trim()) {
       setIsPlaying(false)
       return
    }

    const utterance = new SpeechSynthesisUtterance(textToRead)
    utterance.lang = 'id-ID'
    utterance.rate = settings.ttsSpeed || 0.9
    utterance.pitch = 1.0
    
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        charOffsetRef.current += event.charLength + 1
      }
    }

    utterance.onend = () => {
      charOffsetRef.current = 0
      setIsPlaying(false)
      setIsPaused(false)
    }
    
    utterance.onerror = (e) => {
      if (isCancelingSilently.current) return
      
      charOffsetRef.current = 0
      setIsPlaying(false)
      setIsPaused(false)
    }
    
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
    setIsPaused(false)
  }

  if (!window.speechSynthesis) return null

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white rounded-full shadow-lg border border-gray-200 p-1.5 flex items-center gap-1">
      {!isPaused ? (
        <button onClick={startSpeech} disabled={isPlaying} className={`w-11 h-11 rounded-full flex items-center justify-center transition ${isPlaying ? 'bg-gray-100 text-gray-400 cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
          <Play className="w-5 h-5" />
        </button>
      ) : (
        <button onClick={resumeSpeech} className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700">
          <Play className="w-5 h-5" />
        </button>
      )}
      <button onClick={pauseSpeech} disabled={!isPlaying} className={`w-11 h-11 rounded-full flex items-center justify-center transition ${!isPlaying ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}>
        <Pause className="w-5 h-5" />
      </button>
      <button onClick={stopSpeech} disabled={!isPlaying && !isPaused} className={`w-11 h-11 rounded-full flex items-center justify-center transition ${!isPlaying && !isPaused ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-red-100 text-red-600 hover:bg-red-200'}`}>
        <Square className="w-5 h-5" />
      </button>
      {(isPlaying || isPaused) && (
        <div className="ml-2 px-3 flex items-center gap-2">
          <Volume2 className={`w-4 h-4 text-blue-600 ${isPlaying ? 'animate-pulse' : ''}`} />
          <span className="text-sm text-gray-500">{isPaused ? 'Dijeda' : 'Membacakan...'}</span>
        </div>
      )}
    </div>
  )
}

function WordTooltip({ word, definition, onClose }) {
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.tooltip-content')) onClose()
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="tooltip-content bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-blue-600 capitalize flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {word}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <p className="text-gray-700 leading-relaxed">{definition}</p>
      </div>
    </div>
  )
}

function TextReaderContent({ text, difficultWords = [], isLoading }) {
  const { settings } = useAccessibility()
  const [tooltipWord, setTooltipWord] = useState(null)

  const fontSize = settings.fontSizePercent || 100
  const lineHeight = settings.lineHeight || 1.6

  const difficultWordMap = new Map()
  difficultWords.forEach(({ word, definition }) => {
    difficultWordMap.set(word.toLowerCase(), definition)
  })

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
                <button key={tokenIdx} onClick={() => setTooltipWord({ word: cleanWord, definition })} className="difficult-word inline cursor-help border-b-2 border-dotted border-blue-500 bg-blue-50 rounded px-0.5">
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
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-500">AI sedang menyederhanakan teks...</p>
      </div>
    )
  }

  if (!text) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Belum ada teks untuk dibaca</p>
      </div>
    )
  }

  return (
    <div>
      {difficultWords.length > 0 && (
        <div className="flex flex-wrap gap-4 mb-5 pb-3 border-b border-gray-200">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="w-5 h-5 rounded bg-yellow-200 border border-yellow-400" />
            <span>Kata yang sedang dibaca</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="w-5 h-5 rounded bg-blue-100 border-b-2 border-blue-500" />
            <span>Kata sulit (klik untuk arti)</span>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-200">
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
    setSimplifiedText(document.originalText + '\n\n[Ini adalah teks yang sudah disederhanakan oleh AI]')
    setSummary(['Poin penting pertama dari dokumen', 'Poin penting kedua yang perlu diperhatikan', 'Kesimpulan dari isi dokumen'])
    setDifficultWords([{ word: 'contoh', definition: 'Contoh adalah sesuatu yang dapat dijadikan pola atau acuan' }])
    
    const docs = JSON.parse(localStorage.getItem('lexi_documents') || '[]')
    const updated = docs.map(d => d.id === parseInt(id) ? { ...d, simplifiedText: simplifiedText, summary: summary, difficultWords: difficultWords } : d)
    localStorage.setItem('lexi_documents', JSON.stringify(updated))
    setIsSimplifying(false)
  }

  if (!document) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    )
  }

  const displayText = simplifiedText || document.originalText

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition p-2 rounded-xl">
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
          
          <h1 className="text-sm font-medium text-gray-500 truncate max-w-[150px] sm:max-w-md">{document.fileName}</h1>
          
          <div className="flex gap-2">
            {!simplifiedText && (
              <button onClick={handleSimplify} disabled={isSimplifying} className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2 text-sm">
                <Sparkles className="w-4 h-4" />
                {isSimplifying ? 'Memproses...' : 'Sederhanakan'}
              </button>
            )}
            <button onClick={() => openChat(displayText, document.fileName)} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition flex items-center gap-2 text-sm">
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Tanya Lexi</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {(summary.length > 0 || difficultWords.length > 0) && (
          <div className="mb-6">
            <button onClick={() => setShowSummary(!showSummary)} className="w-full flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition">
              <span className="font-semibold text-gray-900 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                Ringkasan & Kosakata
              </span>
              {showSummary ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            
            {showSummary && (
              <div className="mt-3 space-y-4">
                {summary.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h3 className="font-bold mb-4 text-blue-600 flex items-center gap-2"><Sparkles className="w-4 h-4" /> Poin Penting</h3>
                    <ul className="space-y-3">
                      {summary.map((point, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                          <span className="text-gray-700 leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {difficultWords.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 p-5">
                    <h3 className="font-bold mb-4 text-blue-600 flex items-center gap-2"><BookOpen className="w-4 h-4" /> Kosakata Sulit</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {difficultWords.map(({ word, definition }, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-blue-50 border border-gray-200">
                          <p className="font-bold text-blue-600 capitalize text-sm">{word}</p>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">{definition}</p>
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