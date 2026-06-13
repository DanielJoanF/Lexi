// src/hooks/useFileProcessor.js
'use client'

import { useOCR } from '@/hooks/useOCR'

// Tipe file yang didukung
export const SUPPORTED_TYPES = {
  IMAGE: 'image',
  PDF: 'pdf',
  DOCX: 'docx',
}

/**
 * Deteksi tipe file dari MIME type atau ekstensi nama file.
 */
export function detectFileType(file) {
  const mime = file.type?.toLowerCase() || ''
  const name = file.name?.toLowerCase() || ''

  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|bmp)$/.test(name)) {
    return SUPPORTED_TYPES.IMAGE
  }
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return SUPPORTED_TYPES.PDF
  }
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mime === 'application/msword' ||
    name.endsWith('.docx') ||
    name.endsWith('.doc')
  ) {
    return SUPPORTED_TYPES.DOCX
  }
  return null
}

/**
 * Ekstrak teks dari file PDF menggunakan PDF.js.
 * @param {File} file
 * @param {(progress: number) => void} onProgress
 */
async function extractPdfText(file, onProgress) {
  // Import dinamis agar tidak break SSR Next.js
  const pdfjsLib = await import('pdfjs-dist')

  // Wajib set workerSrc untuk pdfjs-dist v3+
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString()

  const arrayBuffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })

  let lastProgress = 0
  loadingTask.onProgress = ({ loaded, total }) => {
    if (total > 0) {
      const pct = Math.floor((loaded / total) * 30) // 0–30% untuk loading
      if (pct !== lastProgress) {
        lastProgress = pct
        onProgress?.(pct)
      }
    }
  }

  const pdf = await loadingTask.promise
  const totalPages = pdf.numPages
  let fullText = ''

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    const pageText = textContent.items.map((item) => item.str).join(' ')
    fullText += pageText + '\n\n'

    // 30–100% untuk ekstraksi per halaman
    const pct = 30 + Math.floor((pageNum / totalPages) * 70)
    onProgress?.(pct)
  }

  return { text: fullText.trim(), pageCount: totalPages }
}

/**
 * Ekstrak teks dari file DOCX menggunakan mammoth.
 * @param {File} file
 * @param {(progress: number) => void} onProgress
 */
async function extractDocxText(file, onProgress) {
  const mammoth = await import('mammoth')

  onProgress?.(20)
  const arrayBuffer = await file.arrayBuffer()
  onProgress?.(60)

  const result = await mammoth.extractRawText({ arrayBuffer })
  onProgress?.(100)

  if (result.messages?.length) {
    console.warn('Mammoth warnings:', result.messages)
  }

  return { text: result.value.trim() }
}

/**
 * Hook utama: memproses semua jenis file yang didukung.
 */
export function useFileProcessor() {
  const { performOCR } = useOCR()

  /**
   * @param {File} file - File asli yang diupload
   * @param {string|null} imageDataUrl - Data URL untuk file gambar (null untuk PDF/DOCX)
   * @param {string} fileType - Salah satu dari SUPPORTED_TYPES
   * @param {(progress: number) => void} onProgress
   */
  const processFile = async (file, imageDataUrl, fileType, onProgress) => {
    switch (fileType) {
      case SUPPORTED_TYPES.IMAGE: {
        if (!imageDataUrl) throw new Error('Data URL gambar tidak tersedia.')
        const result = await performOCR(imageDataUrl, onProgress)
        return { text: result.text, confidence: result.confidence }
      }

      case SUPPORTED_TYPES.PDF: {
        const result = await extractPdfText(file, onProgress)
        if (!result.text) throw new Error('PDF tidak mengandung teks yang dapat diekstrak. Coba gunakan fitur gambar/kamera untuk PDF scan.')
        return { text: result.text, pageCount: result.pageCount }
      }

      case SUPPORTED_TYPES.DOCX: {
        const result = await extractDocxText(file, onProgress)
        if (!result.text) throw new Error('File Word tidak mengandung teks. Pastikan dokumen tidak kosong.')
        return { text: result.text }
      }

      default:
        throw new Error('Format file tidak didukung. Gunakan JPG, PNG, PDF, atau DOCX.')
    }
  }

  return { processFile }
}
