// src/app/reader/[id]/page.jsx
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import axios from 'axios'
import TextReader from '@/components/reader/TextReader'
import AccessibilityToolbar from '@/components/reader/AccessibilityToolbar'
import SummaryCard from '@/components/reader/SummaryCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAccessibility } from '@/context/AccessibilityContext'
import { useChat } from '@/context/ChatContext'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function ReaderPage() {
  const { id } = useParams()
  const [document, setDocument] = useState(null)
  const [simplifiedText, setSimplifiedText] = useState(null)
  const [summary, setSummary] = useState([])
  const [difficultWords, setDifficultWords] = useState([])
  const [isSimplifying, setIsSimplifying] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const { settings } = useAccessibility()
  const { openChat } = useChat()

  useEffect(() => {
    const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
    const found = docs.find(d => d.id === parseInt(id))
    if (found) {
      setDocument(found)
      // Load hasil AI jika sudah pernah disimpan
      if (found.simplifiedText) setSimplifiedText(found.simplifiedText)
      if (found.summary) setSummary(found.summary)
      if (found.difficultWords) setDifficultWords(found.difficultWords)
    }
  }, [id])

  const handleSimplify = async () => {
    if (!document?.originalText) return

    setIsSimplifying(true)
    try {
      // Panggil endpoint Gemini API backend yang sesungguhnya
      const response = await axios.post(`${API_URL}/api/text/simplify`, {
        text: document.originalText,
        language: 'id',
      })

      const { simplifiedText: simplified, summary: aiSummary, difficultWords: aiWords } = response.data.data

      // Simpan semua hasil AI ke state
      setSimplifiedText(simplified)
      setSummary(aiSummary || [])
      setDifficultWords(aiWords || [])

      // Persisten ke localStorage agar tidak perlu proses ulang saat refresh
      const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
      const updated = docs.map(d =>
        d.id === parseInt(id)
          ? { ...d, simplifiedText: simplified, summary: aiSummary, difficultWords: aiWords, status: 'completed' }
          : d
      )
      localStorage.setItem('sibaca_temp_doc', JSON.stringify(updated))
    } catch (error) {
      console.error('Simplify error:', error)
      const msg = error.response?.data?.message || error.message || 'Gagal menyederhanakan teks.'
      alert(`⚠ ${msg}\n\nPastikan server backend berjalan di port 5000.`)
    } finally {
      setIsSimplifying(false)
    }
  }

  if (!document) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    )
  }

  const displayText = simplifiedText || document.originalText

  return (
    <div className={`min-h-screen ${settings.theme === 'high-contrast' ? 'high-contrast' : ''}`}>
      <AccessibilityToolbar />

      <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
        {/* Header */}
        <div className="mb-6 flex flex-wrap justify-between items-center gap-4">
          <h1 className="text-xl font-semibold text-[var(--color-text)]">
            {document.fileName
              ? document.fileName
              : `Dokumen ${new Date(document.createdAt).toLocaleDateString('id-ID')}`}
          </h1>
          <div className="flex gap-3 flex-wrap">
            {!simplifiedText && (
              <button
                onClick={handleSimplify}
                disabled={isSimplifying}
                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary)]/90 transition disabled:opacity-50 min-h-[44px] flex items-center gap-2"
              >
                {isSimplifying ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyederhanakan...
                  </>
                ) : '🔍 Sederhanakan Teks'}
              </button>
            )}
            {(summary.length > 0 || simplifiedText) && (
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="px-4 py-2 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-md hover:bg-[var(--color-primary)]/20 transition min-h-[44px]"
              >
                {showSummary ? 'Sembunyikan Ringkasan' : '📋 Lihat Ringkasan'}
              </button>
            )}

            {/* Tombol buka chatbot dengan konteks teks aktif */}
            <button
              onClick={() => openChat(displayText)}
              className="px-4 py-2 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition min-h-[44px] flex items-center gap-2"
              aria-label="Tanya Lexi tentang teks ini"
            >
              <MessageCircle className="w-4 h-4" />
              Tanya Lexi
            </button>
          </div>
        </div>

        {/* Summary Card — menggunakan data summary dari Gemini */}
        {showSummary && summary.length > 0 && (
          <div className="mb-6">
            <SummaryCard summary={summary} difficultWords={difficultWords} />
          </div>
        )}

        {/* Text Reader — meneruskan difficultWords dari Gemini */}
        <TextReader
          text={displayText}
          isLoading={isSimplifying}
          difficultWords={difficultWords}
        />
      </div>
    </div>
  )
}