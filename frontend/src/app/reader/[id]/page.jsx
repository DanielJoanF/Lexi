// src/app/reader/[id]/page.jsx
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import TextReader from '../components/reader/TextReader'
import AccessibilityToolbar from '../components/reader/AccessibilityToolbar'
import SummaryCard from '../components/reader/SummaryCard'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useAccessibility } from '../context/AccessibilityContext'
import axios from 'axios'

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
      
      <div className="max-w-4xl mx-auto px-4 py-6 pb-24">
        {/* Header */}
        <div className="mb-6 flex flex-wrap justify-between items-center gap-4">
          <h1 className="text-xl font-semibold text-[var(--color-text)]">
            Dokumen {new Date(document.createdAt).toLocaleDateString('id-ID')}
          </h1>
          <div className="flex gap-3">
            {!simplifiedText && document.status !== 'processing' && (
              <button
                onClick={handleSimplify}
                disabled={isSimplifying}
                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary)]/90 transition disabled:opacity-50 min-h-touch"
              >
                {isSimplifying ? 'Memproses...' : '🔍 Sederhanakan Teks'}
              </button>
            )}
            <button
              onClick={() => setShowSummary(!showSummary)}
              className="px-4 py-2 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-md hover:bg-[var(--color-primary)]/20 transition min-h-touch"
            >
              {showSummary ? 'Sembunyikan Ringkasan' : '📋 Lihat Ringkasan'}
            </button>
          </div>
        </div>

        {/* Summary Card */}
        {showSummary && displayText && (
          <div className="mb-6">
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