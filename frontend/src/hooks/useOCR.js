// src/hooks/useOCR.js
'use client'

import { createWorker } from 'tesseract.js'

export function useOCR() {
  const performOCR = async (imageUrl, onProgress) => {
    const worker = await createWorker('ind')
    
    worker.setLogger(progress => {
      if (onProgress && progress.status === 'recognizing text') {
        onProgress(Math.floor(progress.progress * 100))
      }
    })
    
    const result = await worker.recognize(imageUrl)
    await worker.terminate()
    
    return { text: result.data.text, confidence: result.data.confidence }
  }

  return { performOCR }
}