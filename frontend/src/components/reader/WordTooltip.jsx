// src/components/reader/WordTooltip.jsx
'use client'

import { useEffect, useRef } from 'react'
import { X, BookOpen, Quote } from 'lucide-react'

export default function WordTooltip({ word, definition, onClose }) {
  const tooltipRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  // Handle both string definition (legacy) and object definition (new)
  const content = typeof definition === 'string' 
    ? { meaning: definition, synonym: '', example: '' }
    : definition || { meaning: 'Definisi tidak ditemukan.', synonym: '', example: '' }

  return (
    <div 
      ref={tooltipRef}
      className="fixed z-50 bg-bg rounded-xl shadow-medium border border-secondary/20 p-5 max-w-sm w-full mx-4 animate-in fade-in zoom-in duration-200"
      style={{
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      }}
      role="dialog"
      aria-label={`Definisi kata ${word}`}
    >
      <button 
        onClick={onClose}
        className="absolute top-3 right-3 text-text/40 hover:text-text p-2 rounded-md hover:bg-secondary/10 transition min-h-touch min-w-touch flex items-center justify-center"
        aria-label="Tutup"
      >
        <X className="w-5 h-5" />
      </button>
      
      <h4 className="font-bold text-primary text-xl mb-3 pr-8 capitalize flex items-center gap-2">
        <BookOpen className="w-5 h-5" aria-hidden="true" />
        {word}
      </h4>
      
      <div className="space-y-4">
        <div>
          <h5 className="text-sm font-semibold text-text/60 mb-1 uppercase tracking-wider">Arti Kata</h5>
          <p className="text-base text-text leading-relaxed">{content.meaning}</p>
        </div>
        
        {content.synonym && (
          <div>
            <h5 className="text-sm font-semibold text-text/60 mb-1 uppercase tracking-wider">Sinonim</h5>
            <p className="text-base text-text leading-relaxed">{content.synonym}</p>
          </div>
        )}
        
        {content.example && (
          <div className="bg-primary/5 p-3 rounded-lg border border-primary/10">
            <h5 className="text-sm font-semibold text-primary mb-1 uppercase tracking-wider flex items-center gap-1">
              <Quote className="w-3 h-3" />
              Contoh
            </h5>
            <p className="text-base text-text italic leading-relaxed">"{content.example}"</p>
          </div>
        )}
      </div>
    </div>
  )
}