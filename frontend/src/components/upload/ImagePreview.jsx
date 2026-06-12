// src/components/upload/ImagePreview.jsx
'use client'

import { X } from 'lucide-react'

export default function ImagePreview({ imageUrl, onRemove }) {
  return (
    <div className="rounded-lg overflow-hidden bg-gray-100 border border-[var(--color-secondary)]/20">
      <div className="relative">
        <img src={imageUrl} alt="Preview" className="w-full max-h-96 object-contain" />
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}