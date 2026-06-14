'use client'

import { X, FileText, FileImage, File } from 'lucide-react'
import { SUPPORTED_TYPES } from '@/hooks/useFileProcessor'

function FileTypeIcon({ fileType, className = '' }) {
  if (fileType === SUPPORTED_TYPES.IMAGE) {
    return <FileImage className={className} />
  }
  if (fileType === SUPPORTED_TYPES.PDF) {
    return <FileText className={className} />
  }
  if (fileType === SUPPORTED_TYPES.DOCX) {
    return <File className={className} />
  }
  return <File className={className} />
}

function FileBadge({ fileType }) {
  const labels = {
    [SUPPORTED_TYPES.IMAGE]: { text: 'Gambar', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    [SUPPORTED_TYPES.PDF]: { text: 'PDF', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    [SUPPORTED_TYPES.DOCX]: { text: 'Word', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
  }
  const label = labels[fileType] || { text: 'File', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' }
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${label.color}`}>
      {label.text}
    </span>
  )
}

export default function FilePreview({ file, fileType, imagePreviewUrl, onRemove }) {
  const fileSizeKB = file ? Math.round(file.size / 1024) : 0
  const fileSizeMB = (fileSizeKB / 1024).toFixed(1)
  const displaySize = fileSizeKB > 1024 ? `${fileSizeMB} MB` : `${fileSizeKB} KB`

  return (
    <div className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--bg-card)] shadow-sm">
      {/* Preview area */}
      {fileType === SUPPORTED_TYPES.IMAGE && imagePreviewUrl ? (
        <div className="relative bg-[var(--bg-tertiary)]">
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
        <div className="relative flex flex-col items-center justify-center py-12 px-6 bg-gradient-to-b from-[var(--primary)]/5 to-[var(--primary)]/10">
          <div className="w-20 h-20 rounded-2xl bg-[var(--primary)]/15 flex items-center justify-center mb-4">
            <FileTypeIcon
              fileType={fileType}
              className="w-10 h-10 text-[var(--primary)]"
            />
          </div>
          <FileBadge fileType={fileType} />
          <button
            onClick={onRemove}
            aria-label="Hapus file"
            className="absolute top-2 right-2 p-2 rounded-full bg-[var(--border)]/50 hover:bg-[var(--border)] transition"
          >
            <X className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
        </div>
      )}

      {/* Info bar */}
      <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-2 min-w-0">
          <FileTypeIcon fileType={fileType} className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
            {file?.name || 'File dipilih'}
          </span>
        </div>
        <span className="text-xs text-[var(--text-muted)] flex-shrink-0">{displaySize}</span>
      </div>
    </div>
  )
}