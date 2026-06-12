// src/components/upload/CameraCapture.jsx
'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { Camera, X, RefreshCw, Check } from 'lucide-react'

export default function CameraCapture({ onCapture, onClose }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const [stream, setStream] = useState(null)
  const [capturedImage, setCapturedImage] = useState(null)

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
    } catch (err) {
      console.error('Camera error:', err)
      alert('Tidak dapat mengakses kamera')
      onClose()
    }
  }, [onClose])

  useEffect(() => {
    startCamera()
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [startCamera])

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      const imageData = canvas.toDataURL('image/jpeg')
      setCapturedImage(imageData)
    }
  }

  const retakePhoto = () => {
    setCapturedImage(null)
  }

  const confirmPhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage)
    }
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="flex justify-between items-center p-4 bg-black/50 text-white">
        <h2 className="text-lg font-semibold">Ambil Foto</h2>
        <button onClick={onClose} className="p-2">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-grow flex items-center justify-center p-4">
        {!capturedImage ? (
          <video ref={videoRef} autoPlay playsInline className="max-w-full max-h-full rounded-lg" />
        ) : (
          <img src={capturedImage} alt="Preview" className="max-w-full max-h-full rounded-lg" />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="p-6 flex justify-center gap-6 bg-black/50">
        {!capturedImage ? (
          <button onClick={capturePhoto} className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
            <Camera className="w-8 h-8 text-black" />
          </button>
        ) : (
          <>
            <button onClick={retakePhoto} className="px-6 py-3 bg-gray-600 text-white rounded-md flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Ulang
            </button>
            <button onClick={confirmPhoto} className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-md flex items-center gap-2">
              <Check className="w-5 h-5" />
              Gunakan
            </button>
          </>
        )}
      </div>
    </div>
  )
}