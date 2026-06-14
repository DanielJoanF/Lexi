'use client'

/**
 * useFileExtractor
 * ─────────────────────────────────────────────────────────────────
 * Hook untuk mengekstrak teks dari berbagai tipe file:
 *   - PDF   → pdfjs-dist  (membaca teks dari setiap halaman PDF)
 *   - Image → tesseract.js (OCR — membaca teks dari gambar)
 *   - DOCX  → mammoth      (mengekstrak teks dari file Word)
 *   - TXT   → FileReader   (baca langsung)
 *
 * Semua library di-import secara dinamis (dynamic import) agar
 * tidak memperbesar bundle ukuran halaman awal.
 * ─────────────────────────────────────────────────────────────────
 */

/**
 * Ekstrak teks dari file PDF menggunakan pdfjs-dist.
 * @param {File} file
 * @param {(pct: number) => void} onProgress  — callback progress 0–100
 * @returns {Promise<string>}
 */
async function extractFromPDF(file, onProgress) {
  const pdfjsLib = await import('pdfjs-dist')
  
  // Arahkan ke file worker menggunakan jsDelivr CDN (no CORS restriction)
  // Gunakan pdfjsLib.version agar versi worker selalu cocok dengan versi library
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
  }
  
  const arrayBuffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ 
    data: arrayBuffer,
    useSystemFonts: true,
  })
  const pdf = await loadingTask.promise
  
  const totalPages = pdf.numPages
  let fullText = ''
  
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    
    // Gabungkan semua item teks dalam halaman ini
    const pageText = textContent.items
      .map(item => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    
    if (pageText) {
      fullText += (fullText ? '\n\n' : '') + `[Halaman ${pageNum}]\n${pageText}`
    }
    
    if (onProgress) {
      onProgress(Math.round((pageNum / totalPages) * 80))
    }
  }
  
  return fullText.trim()
}

/**
 * Ekstrak teks dari file gambar menggunakan Tesseract.js (OCR).
 * @param {File} file
 * @param {(pct: number) => void} onProgress
 * @returns {Promise<string>}
 */
async function extractFromImage(file, onProgress) {
  const Tesseract = await import('tesseract.js')
  
  const result = await Tesseract.recognize(
    file,
    'ind+eng', // Prioritaskan Bahasa Indonesia, fallback ke Inggris
    {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 80))
        }
      },
    }
  )
  
  return result.data.text.trim()
}

/**
 * Ekstrak teks dari file DOCX menggunakan mammoth.
 * @param {File} file
 * @param {(pct: number) => void} onProgress
 * @returns {Promise<string>}
 */
async function extractFromDOCX(file, onProgress) {
  const mammoth = await import('mammoth')
  
  if (onProgress) onProgress(20)
  
  const arrayBuffer = await file.arrayBuffer()
  
  if (onProgress) onProgress(50)
  
  const result = await mammoth.extractRawText({ arrayBuffer })
  
  if (onProgress) onProgress(80)
  
  return result.value.trim()
}

/**
 * Ekstrak teks dari file teks biasa (.txt).
 * @param {File} file
 * @returns {Promise<string>}
 */
async function extractFromText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsText(file, 'UTF-8')
  })
}

/**
 * Fungsi utama: pilih metode ekstraksi berdasarkan tipe file.
 *
 * @param {File} file
 * @param {(pct: number, status: string) => void} onProgress
 * @returns {Promise<{ text: string, method: string }>}
 */
export async function extractTextFromFile(file, onProgress) {
  const report = (pct, status) => {
    if (onProgress) onProgress(pct, status)
  }
  
  const isImage = file.type.startsWith('image/')
  const isPDF = file.type === 'application/pdf'
  const isDocx = file.type.includes('wordprocessingml') ||
                 file.type.includes('msword') ||
                 file.name.toLowerCase().endsWith('.docx') ||
                 file.name.toLowerCase().endsWith('.doc')
  const isText = file.type === 'text/plain' ||
                 file.name.toLowerCase().endsWith('.txt')
  
  try {
    if (isText) {
      report(10, 'Membaca file teks...')
      const text = await extractFromText(file)
      report(100, 'Selesai!')
      return { text, method: 'text' }
    }
    
    if (isPDF) {
      report(5, 'Memuat dokumen PDF...')
      const text = await extractFromPDF(file, (pct) => {
        report(pct, `Mengekstrak teks dari PDF... (${pct}%)`)
      })
      report(100, 'Selesai membaca PDF!')
      
      if (!text || text.length < 20) {
        throw new Error('PDF ini tampaknya tidak mengandung teks yang dapat dibaca (mungkin berupa gambar scan). Silakan konversi ke gambar terlebih dahulu.')
      }
      
      return { text, method: 'pdf' }
    }
    
    if (isDocx) {
      report(5, 'Memuat dokumen Word...')
      const text = await extractFromDOCX(file, (pct) => {
        report(pct, `Membaca dokumen Word... (${pct}%)`)
      })
      report(100, 'Selesai membaca Word!')
      
      if (!text || text.length < 10) {
        throw new Error('Dokumen Word ini tidak mengandung teks yang dapat dibaca.')
      }
      
      return { text, method: 'docx' }
    }
    
    if (isImage) {
      report(5, 'Mempersiapkan OCR...')
      const text = await extractFromImage(file, (pct) => {
        report(pct, `OCR sedang membaca teks dari gambar... (${pct}%)`)
      })
      report(100, 'Selesai membaca gambar!')
      
      if (!text || text.length < 5) {
        throw new Error('Tidak ada teks yang terdeteksi dalam gambar ini. Pastikan gambar memiliki teks yang jelas dan terbaca.')
      }
      
      return { text, method: 'ocr' }
    }
    
    throw new Error(`Format file "${file.name}" tidak didukung. Gunakan PDF, gambar (JPG/PNG), atau dokumen Word (DOCX).`)
    
  } catch (error) {
    throw error
  }
}
