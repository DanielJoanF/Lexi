// src/components/reader/WordTooltip.jsx
'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function WordTooltip({ word, definition, onClose, position }) {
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

  return (
    <div 
      ref={tooltipRef}
      className="fixed z-50 bg-white rounded-xl shadow-lg border border-gray-200 p-3 max-w-xs animate-in fade-in zoom-in duration-200"
      style={{
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      }}
    >
      <button 
        onClick={onClose}
        className="absolute top-2 right-2 text-textDark/40 hover:text-textDark"
      >
        <X className="w-4 h-4" />
      </button>
      <h4 className="font-bold text-primary mb-1 pr-6">{word}</h4>
      <p className="text-sm text-textDark/80 leading-relaxed">{definition}</p>
    </div>
  )
}