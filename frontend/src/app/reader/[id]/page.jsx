// src/app/reader/[id]/page.jsx
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { FileText, Sparkles, BookOpen } from 'lucide-react'
import TextReader from '@/components/reader/TextReader'
import AccessibilityToolbar from '@/components/reader/AccessibilityToolbar'
import SummaryCard from '@/components/reader/SummaryCard'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAccessibility } from '@/context/AccessibilityContext'

export default function ReaderPage() {
  const { id } = useParams()
  const [document, setDocument] = useState(null)
  const [simplifiedText, setSimplifiedText] = useState(null)
  const [isSimplifying, setIsSimplifying] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const { settings } = useAccessibility()

  useEffect(() => {
    // Load document from localStorage
    const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
    const found = docs.find(d => d.id === parseInt(id))
    if (found) {
      setDocument(found)
      if (found.simplifiedText) {
        setSimplifiedText(found.simplifiedText)
      }
    }
  }, [id])

  const handleSimplify = async () => {
    if (!document?.originalText) return

    setIsSimplifying(true)
    try {
      // Simulasi API call - ganti dengan endpoint real nanti
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulasi hasil simplifikasi
      const simplified = `[Disederhanakan] ${document.originalText.substring(0, 500)}...`
      setSimplifiedText(simplified)
      
      // Update document
      const docs = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
      const updated = docs.map(d => 
        d.id === parseInt(id) ? { ...d, simplifiedText: simplified, status: 'completed' } : d
      )
      localStorage.setItem('sibaca_temp_doc', JSON.stringify(updated))
    } catch (error) {
      console.error('Simplify error:', error)
      alert('Gagal menyederhanakan teks. Silakan coba lagi.')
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
      
      <div className="max-w-prose mx-auto px-4 py-8 pb-32">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-secondary/20 pb-4">
          <h1 className="text-2xl font-bold text-text flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" aria-hidden="true" />
            <span>Dokumen {new Date(document.createdAt).toLocaleDateString('id-ID')}</span>
          </h1>
          <div className="flex flex-wrap gap-3">
            {!simplifiedText && document.status !== 'processing' && (
              <button
                onClick={handleSimplify}
                disabled={isSimplifying}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition disabled:opacity-50 min-h-touch flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSimplifying ? 'Memproses...' : 'Sederhanakan Teks'}</span>
              </button>
            )}
            <button
              onClick={() => setShowSummary(!showSummary)}
              className="px-4 py-2 bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition min-h-touch flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>{showSummary ? 'Tutup Ringkasan' : 'Lihat Ringkasan'}</span>
            </button>
          </div>
        </div>

        {/* Summary Card */}
        {showSummary && displayText && (
          <div className="mb-10">
            <SummaryCard text={displayText} />
          </div>
        )}

        {/* Text Reader */}
        <TextReader 
          text={displayText}
          isLoading={isSimplifying && !simplifiedText}
        />
      </div>
    </div>
  )
}