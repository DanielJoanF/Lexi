'use client'

import { useState } from 'react'

export const SUPPORTED_TYPES = {
  IMAGE: 'image',
  PDF: 'pdf',
  DOCX: 'docx',
}

export function detectFileType(file) {
  if (file.type.startsWith('image/')) return SUPPORTED_TYPES.IMAGE
  if (file.type === 'application/pdf') return SUPPORTED_TYPES.PDF
  if (file.type.includes('word') || file.name.endsWith('.docx')) return SUPPORTED_TYPES.DOCX
  return null
}

export function useFileProcessor() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)

  const processFile = async (file, imagePreviewUrl, fileType, onProgress) => {
    setIsProcessing(true)
    setError(null)
    
    try {
      for (let i = 0; i <= 100; i += 20) {
        if (onProgress) onProgress(i)
        await new Promise(r => setTimeout(r, 300))
      }
      
      const mockText = `Ini adalah teks contoh dari file "${file.name}".\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit.`
      
      return { text: mockText, fileType }
      
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    processFile,
    isProcessing,
    error,
  }
}