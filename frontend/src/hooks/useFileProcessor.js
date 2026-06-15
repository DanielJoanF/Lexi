'use client'

import { useState } from 'react'
import { useOCR } from './useOCR'
import { simplifyText } from '@/services/api'

export const SUPPORTED_TYPES = {
  IMAGE: 'image',
  PDF: 'pdf',
  DOCX: 'docx',
  TEXT: 'text',
}

export function detectFileType(file) {
  if (file.type.startsWith('image/')) return SUPPORTED_TYPES.IMAGE
  if (file.type === 'application/pdf') return SUPPORTED_TYPES.PDF
  if (file.type.includes('word') || file.name.endsWith('.docx')) return SUPPORTED_TYPES.DOCX
  if (file.type.startsWith('text/') || file.name.endsWith('.txt')) return SUPPORTED_TYPES.TEXT
  return null
}

// ─── Lazy-load PDF.js (cached instance) ───────────────────────────────────────
let _pdfjsLib = null
async function getPdfjs() {
  if (_pdfjsLib) return _pdfjsLib
  _pdfjsLib = await import('pdfjs-dist')
  _pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
  return _pdfjsLib
}

/**
 * Coba ekstrak teks dari PDF secara native (pdfjs).
 * Mengembalikan teks gabungan semua halaman, atau string kosong
 * jika PDF adalah scan (tidak punya layer teks).
 */
async function extractPdfTextNative(arrayBuffer, pdf, onProgress, totalPages) {
  let fullText = ''

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    // Gabungkan string dari semua item teks
    const pageText = content.items
      .filter((item) => item.str && item.str.trim())
      .map((item) => item.str)
      .join(' ')
    fullText += pageText + '\n\n'

    if (onProgress) {
      // Progres 10–55% untuk fase ekstraksi native
      onProgress(10 + Math.floor((i / totalPages) * 45))
    }
  }

  return fullText.trim()
}

/**
 * OCR per halaman PDF (untuk PDF hasil scan yang tidak punya teks native).
 * Render setiap halaman ke canvas → dataURL → Tesseract OCR.
 */
async function extractPdfTextOCR(pdf, performOCR, onProgress, totalPages) {
  let fullText = ''

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i)

    // Render halaman ke canvas dengan scale 2x (kualitas OCR lebih baik)
    const viewport = page.getViewport({ scale: 2 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')

    await page.render({ canvasContext: ctx, viewport }).promise

    const dataUrl = canvas.toDataURL('image/png')

    // Jalankan Tesseract OCR pada gambar halaman
    const ocrResult = await performOCR(dataUrl)
    fullText += (ocrResult.text || '') + '\n\n'

    if (onProgress) {
      // Progres 55–90% untuk fase OCR
      onProgress(55 + Math.floor((i / totalPages) * 35))
    }
  }

  return fullText.trim()
}

/**
 * Ekstrak teks dari PDF:
 * 1. Coba native (PDF.js text layer) — cepat
 * 2. Jika hasilnya kosong/minim → OCR per halaman via Tesseract — akurat untuk scan
 */
async function extractPdfText(file, performOCR, onProgress) {
  const arrayBuffer = await file.arrayBuffer()
  const pdfjsLib = await getPdfjs()

  if (onProgress) onProgress(10)

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) })
  const pdf = await loadingTask.promise
  const totalPages = pdf.numPages

  console.log(`[PDF] ${totalPages} halaman terdeteksi`)

  // Coba ekstraksi native dulu
  const nativeText = await extractPdfTextNative(arrayBuffer, pdf, onProgress, totalPages)
  console.log(`[PDF] Teks native: ${nativeText.length} karakter`)

  // Jika teks native cukup (> 50 karakter), gunakan langsung
  if (nativeText.length > 50) {
    return nativeText
  }

  // PDF adalah scan → fallback ke OCR per halaman
  console.log('[PDF] Teks native terlalu sedikit → beralih ke OCR per halaman...')
  if (onProgress) onProgress(55)

  const ocrText = await extractPdfTextOCR(pdf, performOCR, onProgress, totalPages)
  console.log(`[PDF] Teks OCR: ${ocrText.length} karakter`)

  return ocrText
}

/**
 * Ekstrak teks dari file DOCX menggunakan mammoth.js.
 */
async function extractDocxText(file, onProgress) {
  const arrayBuffer = await file.arrayBuffer()
  const mammoth = await import('mammoth')
  const result = await mammoth.extractRawText({ arrayBuffer })
  if (onProgress) onProgress(50)
  return result.value.trim()
}

/**
 * Hook utama untuk memproses file dan memanggil backend AI.
 * Alur:
 *   1. Ekstrak teks dari file (OCR / PDF native+OCR / DOCX)
 *   2. Kirim teks ke backend → Gemini AI menyederhanakan
 *   3. Return { simplifiedText, summary, difficultWords, documentId }
 */
export function useFileProcessor() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const { performOCR } = useOCR()

  /**
   * @param {File} file
   * @param {string|null} imagePreviewUrl - Data URL untuk gambar (dipakai OCR)
   * @param {string} fileType - SUPPORTED_TYPES value
   * @param {(progress: number) => void} [onProgress]
   * @returns {Promise<{ simplifiedText, summary, difficultWords, documentId }>}
   */
  const processFile = async (file, imagePreviewUrl, fileType, onProgress) => {
    setIsProcessing(true)
    setError(null)

    try {
      let rawText = ''

      // ── FASE 1: Ekstraksi Teks ─────────────────────────────────────────────
      if (fileType === SUPPORTED_TYPES.IMAGE) {
        if (!imagePreviewUrl) throw new Error('Preview URL gambar tidak tersedia untuk OCR.')
        if (onProgress) onProgress(5)

        const ocrResult = await performOCR(imagePreviewUrl, (p) => {
          // OCR progress: 5% → 65%
          if (onProgress) onProgress(5 + Math.floor(p * 0.60))
        })
        rawText = ocrResult.text

      } else if (fileType === SUPPORTED_TYPES.PDF) {
        // PDF: coba native extract dulu, fallback ke OCR jika scan
        rawText = await extractPdfText(file, performOCR, onProgress)

      } else if (fileType === SUPPORTED_TYPES.DOCX) {
        if (onProgress) onProgress(10)
        rawText = await extractDocxText(file, onProgress)

      } else if (fileType === SUPPORTED_TYPES.TEXT) {
        if (onProgress) onProgress(10)
        rawText = await file.text()

      } else {
        throw new Error('Tipe file tidak didukung.')
      }

      console.log(`[FileProcessor] rawText length: ${rawText?.length ?? 0}`)
      console.log(`[FileProcessor] rawText preview: ${rawText?.slice(0, 150)}`)

      if (!rawText || rawText.trim().length < 10) {
        throw new Error(
          'Tidak dapat mengekstrak teks dari file ini. ' +
          'Pastikan file tidak kosong. Untuk gambar, pastikan teks terlihat jelas.'
        )
      }

      // Potong teks jika melebihi batas backend (5000 karakter)
      const trimmedText = rawText.trim().slice(0, 5000)

      // ── FASE 2: Kirim ke Backend AI ───────────────────────────────────────
      if (onProgress) onProgress(70)
      console.log(`[FileProcessor] Mengirim ${trimmedText.length} karakter ke backend...`)

      const result = await simplifyText(trimmedText, file.name)

      if (onProgress) onProgress(100)
      return result

    } catch (err) {
      console.error('[FileProcessor] Error:', err.message)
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