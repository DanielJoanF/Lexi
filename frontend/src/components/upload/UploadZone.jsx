'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload, FolderOpen, Camera } from 'lucide-react'
import { detectFileType, SUPPORTED_TYPES } from '@/hooks/useFileProcessor'

export default function UploadZone({ onFileSelect, onCameraClick }) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const processFile = useCallback((file) => {
    setError('')
    const fileType = detectFileType(file)
    
    if (!fileType) {
      setError('Format tidak didukung. Gunakan JPG, PNG, PDF, atau DOCX.')
      return false
    }
    
    if (file.size > 10 * 1024 * 1024) {
      setError('Ukuran file maksimal 10MB.')
      return false
    }
    
    onFileSelect(file, fileType)
    return true
  }, [onFileSelect])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const handleFileInput = useCallback((e) => {
    const file = e.target.files[0]
    if (file) processFile(file)
    e.target.value = ''
  }, [processFile])

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer
          ${isDragging 
            ? 'border-[var(--primary)] bg-[var(--primary-light)] scale-[1.01]' 
            : 'border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--bg-tertiary)]'
          }
        `}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)]/10 to-[var(--secondary)]/10 flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-[var(--primary)]" />
        </div>
        
        <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
          Upload Dokumen
        </h3>
        
        <p className="text-[var(--text-secondary)] text-sm mb-1">
          Drag & drop file di sini
        </p>
        
        <p className="text-[var(--text-muted)] text-xs mb-4">
          atau
        </p>
        
        {/* Tombol Pilih File */}
        <button
          onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click() }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-medium hover:shadow-lg transition-all"
        >
          <FolderOpen className="w-4 h-4" />
          Pilih File dari Komputer
        </button>
        
        <p className="text-xs text-[var(--text-muted)] mt-4">
          Mendukung: JPG, PNG, PDF, DOCX (Maks. 10MB)
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.docx"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>
      
      {/* Tombol Kamera */}
      {onCameraClick && (
        <button
          onClick={onCameraClick}
          className="w-full py-3 rounded-xl border-2 border-dashed border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] hover:bg-[var(--primary-light)] transition-all flex items-center justify-center gap-2"
        >
          <Camera className="w-5 h-5" />
          Ambil Foto dengan Kamera
        </button>
      )}
      
      {/* Error Message */}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}