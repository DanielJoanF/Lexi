// src/services/api.js
// Fungsi untuk berkomunikasi dengan Lexi Backend API

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

/**
 * Kirim teks ke backend untuk disederhanakan oleh AI.
 * @param {string} text - Teks mentah hasil OCR / ekstraksi
 * @param {string} [title] - Judul dokumen (opsional)
 * @returns {Promise<{ simplifiedText, summary, difficultWords, documentId }>}
 */
export async function simplifyText(text, title = '') {
  const response = await fetch(`${API_URL}/api/text/simplify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, title }),
  })

  const data = await response.json()

  if (!response.ok) {
    const message = data?.error || data?.message || `Error ${response.status}`
    throw new Error(message)
  }

  return data.data
}

/**
 * Kirim pesan ke chatbot Lexi.
 * @param {string} message - Pesan user
 * @param {Array} [history] - Riwayat percakapan sebelumnya
 * @returns {Promise<any>}
 */
export async function sendChat(message, history = []) {
  const response = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  })

  const data = await response.json()

  if (!response.ok) {
    const message = data?.error || data?.message || `Error ${response.status}`
    throw new Error(message)
  }

  return data.data
}
