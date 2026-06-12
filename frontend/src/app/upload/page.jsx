// src/app/upload/page.jsx
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import UploadZone from '@/components/upload/UploadZone'  // PERBAIKI: gunakan @/
import CameraCapture from '@/components/upload/CameraCapture'  // PERBAIKI: gunakan @/
import ImagePreview from '@/components/upload/ImagePreview'  // PERBAIKI: gunakan @/
import LoadingSpinner from '@/components/common/LoadingSpinner'
import ProgressBar from '@/components/common/ProgressBar'
import Button from '@/components/common/Button'
import { useOCR } from '@/hooks/useOCR'

export default function UploadPage() {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState(null)
  const [showCamera, setShowCamera] = useState(false)
  const [ocrProgress, setOcrProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [ocrStatus, setOcrStatus] = useState('')
  const { performOCR } = useOCR()

  const handleFileSelect = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      setSelectedImage(e.target.result)
    }
    reader.readAsDataURL(file)
  }, [])

  const handleCameraCapture = useCallback((imageData) => {
    setSelectedImage(imageData)
    setShowCamera(false)
  }, [])

  const handleProcessImage = async () => {
    if (!selectedImage) return

    setIsProcessing(true)
    setOcrProgress(0)
    setOcrStatus('Membaca gambar...')

    try {
      const result = await performOCR(selectedImage, (progress) => {
        setOcrProgress(progress)
        if (progress < 30) setOcrStatus('Membaca gambar...')
        else if (progress < 70) setOcrStatus('Mengekstrak teks...')
        else setOcrStatus('Menyelesaikan...')
      })

      const tempDoc = {
        id: Date.now(),
        originalText: result.text,
        simplifiedText: null,
        imagePreview: selectedImage,
        createdAt: new Date().toISOString(),
        status: 'processing'
      }

      const existing = JSON.parse(localStorage.getItem('sibaca_temp_doc') || '[]')
      existing.push(tempDoc)
      localStorage.setItem('sibaca_temp_doc', JSON.stringify(existing))

      router.push(`/reader/${tempDoc.id}`)
    } catch (error) {
      console.error('OCR Error:', error)
      alert('Gagal memproses gambar. Silakan coba lagi.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (showCamera) {
    return <CameraCapture onCapture={handleCameraCapture} onClose={() => setShowCamera(false)} />
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text)] mb-3">
          Upload Teks
        </h1>
        <p className="text-[var(--color-text)]/70 text-lg">
          Upload foto halaman buku atau dokumen yang ingin dibaca
        </p>
      </div>

      {!selectedImage ? (
        <div className="space-y-6">
          <UploadZone onFileSelect={handleFileSelect} />
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--color-secondary)]/20" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[var(--color-bg)] text-[var(--color-text)]/50">atau</span>
            </div>
          </div>
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => setShowCamera(true)}
              className="gap-2"
            >
              📷 Ambil Foto
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <ImagePreview imageUrl={selectedImage} onRemove={() => setSelectedImage(null)} />
          
          {isProcessing ? (
            <div className="space-y-4">
              <ProgressBar progress={ocrProgress} label={ocrStatus} />
            </div>
          ) : (
            <Button onClick={handleProcessImage} size="lg" className="w-full">
              Proses Gambar
            </Button>
          )}
        </div>
      )}
    </div>
  )
}