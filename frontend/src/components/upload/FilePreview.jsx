// src/components/upload/FilePreview.jsx
'use client'

import { X, FileText, FileImage, File } from 'lucide-react'
import { SUPPORTED_TYPES } from '@/hooks/useFileProcessor'

/**
 * Ikon dan label untuk setiap tipe file.
 */
function FileTypeIcon({ fileType, className = '' }) {
  if (fileType === SUPPORTED_TYPES.IMAGE) {
    return <FileImage className={className} />
  }
  if (fileType === SUPPORTED_TYPES.PDF) {
    return (
      <div className="flex flex-col items-center">
        <FileText className={className} />
      </div>
    )
  }
  if (fileType === SUPPORTED_TYPES.DOCX) {
    return <File className={className} />
  }
  return <File className={className} />
}

function FileBadge({ fileType }) {
  const labels = {
    [SUPPORTED_TYPES.IMAGE]: { text: 'Gambar', color: 'bg-blue-100 text-blue-700' },
    [SUPPORTED_TYPES.PDF]: { text: 'PDF', color: 'bg-red-100 text-red-700' },
    [SUPPORTED_TYPES.DOCX]: { text: 'Word', color: 'bg-indigo-100 text-indigo-700' },
  }
  const label = labels[fileType] || { text: 'File', color: 'bg-gray-100 text-gray-700' }
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${label.color}`}>
      {label.text}
    </span>
  )
}

/**
 * Komponen preview universal untuk image, PDF, dan DOCX.
 *
 * Props:
 *  - file: File asli (untuk nama & ukuran)
 *  - fileType: 'image' | 'pdf' | 'docx'
 *  - imagePreviewUrl: string (hanya untuk tipe image)
 *  - onRemove: () => void
 */
export default function FilePreview({ file, fileType, imagePreviewUrl, onRemove }) {
  const fileSizeKB = file ? Math.round(file.size / 1024) : 0
  const fileSizeMB = (fileSizeKB / 1024).toFixed(1)
  const displaySize = fileSizeKB > 1024 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`

  return (
    <div className="rounded-xl overflow-hidden border border-[var(--color-secondary)]/20 bg-[var(--color-bg)] shadow-sm">
      {/* Preview area */}
      {fileType === SUPPORTED_TYPES.IMAGE && imagePreviewUrl ? (
        <div className="relative bg-gray-100">
          <img
            src={imagePreviewUrl}
            alt="Preview gambar"
            className="w-full max-h-80 object-contain"
          />
          <button
            onClick={onRemove}
            aria-label="Hapus file"
            className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Non-image: tampilkan ikon besar + nama file */
        <div className="relative flex flex-col items-center justify-center py-12 px-6 bg-gradient-to-b from-[var(--color-primary)]/5 to-[var(--color-primary)]/10">
          <div className="w-20 h-20 rounded-2xl bg-[var(--color-primary)]/15 flex items-center justify-center mb-4">
            <FileTypeIcon
              fileType={fileType}
              className="w-10 h-10 text-[var(--color-primary)]"
            />
          </div>
          <FileBadge fileType={fileType} />
          <button
            onClick={onRemove}
            aria-label="Hapus file"
            className="absolute top-2 right-2 p-2 bg-[var(--color-secondary)]/20 rounded-full hover:bg-[var(--color-secondary)]/40 transition"
          >
            <X className="w-4 h-4 text-[var(--color-text)]" />
          </button>
        </div>
      )}

      {/* Info bar */}
      <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-[var(--color-secondary)]/10">
        <div className="flex items-center gap-2 min-w-0">
          <FileTypeIcon fileType={fileType} className="w-4 h-4 text-[var(--color-secondary)] flex-shrink-0" />
          <span className="text-sm font-medium text-[var(--color-text)] truncate">
            {file?.name || 'File dipilih'}
          </span>
        </div>
        <span className="text-xs text-[var(--color-text)]/50 flex-shrink-0">{displaySize}</span>
      </div>
    </div>
  )
}
