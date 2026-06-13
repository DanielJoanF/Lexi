// src/components/upload/UploadZone.jsx
'use client'

import { useCallback, useState } from 'react'
import { Upload } from 'lucide-react'
import { detectFileType } from '@/hooks/useFileProcessor'

const ACCEPT_EXTENSIONS = 'image/*,.pdf,.docx,.doc'

export default function UploadZone({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false)
  const [dropError, setDropError] = useState('')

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
    setDropError('')
    const file = e.dataTransfer.files[0]
    if (!file) return

    const fileType = detectFileType(file)
    if (!fileType) {
      setDropError('Format tidak didukung. Gunakan JPG, PNG, PDF, atau DOCX.')
      return
    }
    onFileSelect(file, fileType)
  }, [onFileSelect])

  const handleFileInput = useCallback((e) => {
    setDropError('')
    const file = e.target.files[0]
    if (!file) return

    const fileType = detectFileType(file)
    if (!fileType) {
      setDropError('Format tidak didukung. Gunakan JPG, PNG, PDF, atau DOCX.')
      return
    }
    onFileSelect(file, fileType)
    // Reset value agar file yang sama bisa dipilih ulang
    e.target.value = ''
  }, [onFileSelect])

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        border-2 border-dashed rounded-xl p-12 text-center transition-all
        ${isDragging
          ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5 scale-[1.01]'
          : 'border-[var(--color-secondary)]/30 hover:border-[var(--color-primary)]/50'
        }
      `}
    >
      <div className="w-20 h-20 bg-[var(--color-primary)]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Upload className="w-10 h-10 text-[var(--color-primary)]" />
      </div>
      <h3 className="text-xl font-semibold mb-2">Upload Dokumen</h3>
      <p className="text-[var(--color-text)]/60 mb-2">
        Drag &amp; drop file di sini, atau klik untuk memilih
      </p>
      <p className="text-sm text-[var(--color-text)]/40 mb-6">
        Mendukung: JPG, PNG, PDF, DOCX
      </p>

      {dropError && (
        <p className="text-sm text-[var(--color-error)] mb-4 font-medium" role="alert">
          ⚠ {dropError}
        </p>
      )}

      <label className="inline-block px-6 py-2 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/90 cursor-pointer transition font-medium">
        Pilih File
        <input
          type="file"
          className="hidden"
          accept={ACCEPT_EXTENSIONS}
          onChange={handleFileInput}
        />
      </label>
    </div>
  )
}