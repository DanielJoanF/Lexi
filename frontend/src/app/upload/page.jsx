// src/app/upload/page.jsx
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import UploadZone from '@/components/upload/UploadZone'
import CameraCapture from '@/components/upload/CameraCapture'
import FilePreview from '@/components/upload/FilePreview'
import ProgressBar from '@/components/common/ProgressBar'
import Button from '@/components/common/Button'
import { useFileProcessor, SUPPORTED_TYPES, detectFileType } from '@/hooks/useFileProcessor'

/**
 * Label status progress berdasarkan tipe file dan persentase.
 */
function getProgressStatus(fileType, progress) {
  if (fileType === SUPPORTED_TYPES.IMAGE) {
    if (progress < 20) return 'Mendownload model bahasa...'
    if (progress < 40) return 'Menginisialisasi OCR...'
    if (progress < 70) return 'Mengekstrak teks dari gambar...'
    return 'Menyelesaikan...'
  }
  if (fileType === SUPPORTED_TYPES.PDF) {
    if (progress < 30) return 'Memuat dokumen PDF...'
    if (progress < 70) return 'Mengekstrak teks per halaman...'
    return 'Menyelesaikan...'
  }
  if (fileType === SUPPORTED_TYPES.DOCX) {
    if (progress < 20) return 'Memuat file Word...'
    if (progress < 60) return 'Membaca isi dokumen...'
    return 'Menyelesaikan...'
  }
  return 'Memproses...'
}

export default function UploadPage() {
  const router = useRouter()
  const { processFile } = useFileProcessor()

  // selectedFile: { file: File, fileType: string, imagePreviewUrl: string|null }
  const [selectedFile, setSelectedFile] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [statusText, setStatusText] = useState('')

  // Dipanggil oleh UploadZone ketika user pilih file
  const handleFileSelect = useCallback((file, fileType) => {
    if (fileType === SUPPORTED_TYPES.IMAGE) {
      // Buat preview URL untuk gambar
      const reader = new FileReader()
      reader.onload = (e) => {
        setSelectedFile({ file, fileType, imagePreviewUrl: e.target.result })
      }
      reader.readAsDataURL(file)
    } else {
      // PDF/DOCX: tidak perlu preview URL
      setSelectedFile({ file, fileType, imagePreviewUrl: null })
    }
  }, [])

  // Dipanggil oleh CameraCapture
  const handleCameraCapture = useCallback((imageDataUrl) => {
    // Konversi data URL kamera menjadi File object
    const blob = dataURLtoBlob(imageDataUrl)
    const file = new File([blob], 'camera_capture.jpg', { type: 'image/jpeg' })
    setSelectedFile({
      file,
      fileType: SUPPORTED_TYPES.IMAGE,
      imagePreviewUrl: imageDataUrl,
    })
    setShowCamera(false)
  }, [])

  const handleProcessFile = async () => {
    if (!selectedFile) return
    const { file, fileType, imagePreviewUrl } = selectedFile

    setIsProcessing(true)
    setProgress(0)
    setStatusText(getProgressStatus(fileType, 0))

    try {
      const result = await processFile(file, imagePreviewUrl, fileType, (pct) => {
        setProgress(pct)
        setStatusText(getProgressStatus(fileType, pct))
      })

      if (!result.text || result.text.trim().length === 0) {
        setStatusText('')
        alert('Tidak ada teks yang berhasil diekstrak. Coba file yang berbeda atau gunakan kamera untuk gambar.')
        setIsProcessing(false)
        return
      }

      const tempDoc = {
        id: Date.now(),
        originalText: result.text,
        simplifiedText: null,
        imagePreview: fileType === SUPPORTED_TYPES.IMAGE ? imagePreviewUrl : null,
        fileName: file.name,
        fileType,
        pageCount: result.pageCount || null,
        confidence: result.confidence || null,
        createdAt: new Date().toISOString(),
        status: 'processing',
      }

      const existing = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
      existing.push(tempDoc)
      localStorage.setItem('sibaca_temp_doc', JSON.stringify(existing))

      router.push(`/reader/${tempDoc.id}`)
    } catch (error) {
      console.error('Process Error:', error)
      setStatusText('')
      alert(error.message || 'Gagal memproses file. Silakan coba lagi.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (showCamera) {
    return <CameraCapture onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />
  }

  const processButtonLabel = selectedFile
    ? selectedFile.fileType === SUPPORTED_TYPES.IMAGE
      ? '🖼 Proses Gambar'
      : selectedFile.fileType === SUPPORTED_TYPES.PDF
      ? '📄 Proses PDF'
      : '📝 Proses Dokumen Word'
    : 'Proses Dokumen'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text)] mb-3">
          Upload Dokumen
        </h1>
        <p className="text-[var(--color-text)]/70 text-lg">
          Upload gambar, PDF, atau file Word untuk dibaca dan disederhanakan
        </p>
      </div>

      {!selectedFile ? (
        <div className="space-y-6">
          <UploadZone onFileSelect={handleFileSelect} />
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-secondary/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-text/50">atau</span>
            </div>
          </div>
          
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setShowCamera(true)}
              className="w-full sm:w-auto"
            >
              Ambil Foto dengan Kamera
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <FilePreview
            file={selectedFile.file}
            fileType={selectedFile.fileType}
            imagePreviewUrl={selectedFile.imagePreviewUrl}
            onRemove={() => setSelectedFile(null)}
          />

          {isProcessing ? (
            <div className="space-y-4">
              <ProgressBar progress={progress} label={statusText} />
            </div>
          ) : (
            <Button onClick={handleProcessFile} size="lg" className="w-full">
              {processButtonLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Helper ───────────────────────────────────────────────
function dataURLtoBlob(dataURL) {
  const [header, data] = dataURL.split(',')
  const mime = header.match(/:(.*?);/)[1]
  const binary = atob(data)
  const array = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i)
  return new Blob([array], { type: mime })
}