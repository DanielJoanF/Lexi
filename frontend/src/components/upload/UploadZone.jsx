// src/components/upload/UploadZone.jsx
'use client'

import { useCallback, useState } from 'react'
import { Camera } from 'lucide-react'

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
        border-2 border-dashed rounded-xl p-16 text-center transition-all cursor-pointer
        ${isDragging 
          ? 'border-primary bg-primary/10' 
          : 'border-secondary/30 hover:border-primary/50 hover:bg-primary/5'
        }
      `}
      onClick={() => document.getElementById('file-upload').click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          document.getElementById('file-upload').click()
        }
      }}
      aria-label="Area upload foto. Klik atau drag file ke sini."
    >
      <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <Camera className="w-12 h-12 text-primary" aria-hidden="true" />
      </div>
      
      <h2 className="text-2xl font-semibold text-text mb-3">Pilih File Foto</h2>
      <p className="text-text/70 text-lg mb-6 leading-relaxed">
        Klik di sini atau tarik file foto ke area ini.
      </p>
      
      <div className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition min-h-touch">
        Pilih Foto dari Perangkat
      </div>
      
      <input
        id="file-upload"
        type="file"
        className="hidden"
        accept="image/*"
        onChange={handleFileInput}
        tabIndex={-1}
      />
    </div>
  )
}