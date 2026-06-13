// src/hooks/useOCR.js
'use client'

import { createWorker } from 'tesseract.js'

export function useOCR() {
  const performOCR = async (imageUrl, onProgress) => {
    let worker = null
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('OCR timeout: proses terlalu lama (> 2 menit)')), 120000)
    )

    try {
      // Validasi image URL
      if (!imageUrl) {
        throw new Error('Image URL tidak valid')
      }

      // Buat worker dengan logger terintegrasi (Tesseract.js v5 API)
      // PENTING: Di v5, logger dipass saat createWorker(), bukan lewat setLogger()
      console.log('Initializing OCR worker...')
      worker = await Promise.race([
        createWorker('ind', 1, {
          logger: (progress) => {
            console.log('OCR Progress:', progress)
            if (onProgress) {
              if (progress.status === 'downloading language traineddata') {
                onProgress(Math.floor(progress.progress * 20)) // 0-20%
              } else if (progress.status === 'initializing api') {
                onProgress(20 + Math.floor(progress.progress * 20)) // 20-40%
              } else if (progress.status === 'recognizing text') {
                onProgress(40 + Math.floor(progress.progress * 60)) // 40-100%
              }
            }
          },
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Worker initialization timeout')), 30000)
        )
      ])

      console.log('Starting OCR recognition...')

      // Recognize dengan timeout
      const result = await Promise.race([
        worker.recognize(imageUrl),
        timeout
      ])

      if (!result.data || !result.data.text) {
        throw new Error('OCR tidak mengembalikan hasil teks')
      }

      console.log('OCR completed successfully')
      return {
        text: result.data.text,
        confidence: result.data.confidence || 0,
        success: true
      }
    } catch (error) {
      console.error('OCR Error Details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      })

      // Tentukan pesan error yang user-friendly
      let userMessage = 'Gagal memproses gambar. '
      if (error.message.includes('timeout')) {
        userMessage += 'Proses terlalu lama. Coba gambar yang lebih sederhana.'
      } else if (error.message.includes('initialization')) {
        userMessage += 'Gagal menginisialisasi OCR. Silakan refresh halaman.'
      } else if (error.message.includes('language')) {
        userMessage += 'Gagal memuat bahasa Indonesia. Coba bahasa Inggris.'
      } else if (error.message.includes('not valid')) {
        userMessage += 'Format gambar tidak didukung. Gunakan JPG atau PNG.'
      }

      throw new Error(userMessage)
    } finally {
      // Cleanup
      if (worker) {
        try {
          console.log('Terminating OCR worker...')
          await worker.terminate()
        } catch (e) {
          console.warn('Error terminating worker:', e)
        }
      }
    }
  }

  return { performOCR }
}