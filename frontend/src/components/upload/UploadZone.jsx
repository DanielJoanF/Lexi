// src/components/upload/UploadZone.jsx
'use client'

import { useCallback, useState } from 'react'
import { Upload } from 'lucide-react'

export default function UploadZone({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file)
    }
  }, [onFileSelect])

  const handleFileInput = useCallback((e) => {
    const file = e.target.files[0]
    if (file) {
      onFileSelect(file)
    }
  }, [onFileSelect])

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        border-2 border-dashed rounded-lg p-12 text-center transition-all
        ${isDragging 
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5' 
          : 'border-[var(--color-secondary)]/30 hover:border-[var(--color-primary)]/50'
        }
      `}
    >
      <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center mx-auto mb-4">
        <Upload className="w-10 h-10 text-[var(--color-primary)]" />
      </div>
      <h3 className="text-xl font-semibold mb-2">Upload File</h3>
      <p className="text-[var(--color-text)]/60 mb-4">
        Drag & drop file di sini, atau klik untuk memilih
      </p>
      <p className="text-sm text-[var(--color-text)]/40 mb-6">
        Mendukung: JPG, PNG
      </p>
      <label className="inline-block px-6 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary)]/90 cursor-pointer transition">
        Pilih File
        <input
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileInput}
        />
      </label>
    </div>
  )
}