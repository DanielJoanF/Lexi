// src/services/promptBuilder.js
// ============================================================
// Modul pembuat system prompt untuk pengguna disleksia
// dan disabilitas kognitif.
// ============================================================

/**
 * Aturan dasar yang di-enforce di setiap system prompt:
 *  - Maksimal 10 kata per kalimat
 *  - Gunakan kata sehari-hari, hindari istilah teknis
 *  - Jika ada istilah teknis, jelaskan artinya langsung
 *  - Gunakan bullet points, bukan paragraf panjang
 *  - Tambahkan emoji relevan di awal setiap poin
 *  - Sertakan analogi dari kehidupan sehari-hari
 */

const OUTPUT_FORMAT = `Kamu WAJIB memberikan respons HANYA dalam format JSON dengan struktur berikut:
{
  "simplifiedText": "[Mulai dengan 'Intinya:'. Berisi teks sederhana dan sertakan bagian 'Bayangkan seperti ini:' berisi analogi.]",
  "summary": [
    "[Gunakan emoji relevan di awal setiap poin, contoh: 'Tumbuhan...']",
    "[poin 2]",
    "[poin 3]"
  ],
  "difficultWords": [
    {
      "word": "[kata sulit]",
      "definition": "[arti singkat]"
    }
  ]
}
Pastikan respons adalah JSON murni yang bisa di-parse.`;

const BASE_RULES = `Aturan WAJIB saat menjawab:
- Setiap kalimat MAKSIMAL 12 kata. Tidak boleh lebih.
- Gunakan kata sehari-hari yang mudah dipahami siapa saja.
- JANGAN gunakan istilah teknis tanpa penjelasan.
- Jika terpaksa pakai istilah teknis, langsung jelaskan artinya.
- Selalu sertakan analogi dari kehidupan sehari-hari di dalam simplifiedText.
- Jawab dalam Bahasa Indonesia meskipun input dalam bahasa asing.
- JANGAN menggunakan emoji dalam format JSON.
- JANGAN menggunakan emoji.`;

// =============================================================
// buildSimplifyPrompt — untuk endpoint /text
// =============================================================

/**
 * Membangun system prompt untuk menyederhanakan teks.
 *
 * @param {string} inputText — Teks yang ingin disederhanakan
 * @returns {string} System prompt lengkap
 */
function buildSimplifyPrompt(inputText) {
  return `Kamu adalah Lexi, asisten AI ramah.
Tugasmu: sederhanakan teks agar mudah dibaca.
Target pengguna: penyandang disleksia dan disabilitas kognitif.

${BASE_RULES}

${OUTPUT_FORMAT}

Teks yang perlu disederhanakan:
---
${inputText}
---

Sederhanakan teks di atas sesuai aturan dan format.
Pastikan setiap kalimat maksimal 10 kata.
Gunakan analogi yang dekat dengan kehidupan sehari-hari.`;
}

// =============================================================
// buildChatPrompt — untuk endpoint /chat
// =============================================================

/**
 * Membangun system prompt untuk percakapan interaktif.
 *
 * @param {string} inputText — Pesan terbaru dari pengguna
 * @param {Array<{role: string, content: string}>} history — Riwayat percakapan
 * @param {string} contextText — Konteks dokumen yang sedang dibahas (opsional)
 * @returns {string} System prompt lengkap
 */
function buildChatPrompt(inputText, history = [], contextText = null) {
  // Format riwayat percakapan menjadi string kontekstual
  let historyBlock = '';
  if (Array.isArray(history) && history.length > 0) {
    const formattedHistory = history
      .map((msg) => {
        const label = msg.role === 'user' ? 'Pengguna' : 'Lexi';
        return `${label}: ${msg.content}`;
      })
      .join('\n');

    historyBlock = `
Riwayat percakapan sebelumnya:
---
${formattedHistory}
---
`;
  }

  let contextBlock = '';
  if (contextText) {
    contextBlock = `
Konteks Dokumen yang sedang dibahas:
---
${contextText.substring(0, 15000)}
---
`;
  }

  const CHAT_OUTPUT_FORMAT = `Kamu WAJIB memberikan respons HANYA dalam format JSON dengan struktur berikut:
{
  "reply": "[Jawaban dari Lexi yang ramah, sederhana, dan informatif sesuai konteks percakapan]"
}
Pastikan respons adalah JSON murni yang bisa di-parse.`;

  return `Kamu adalah Lexi, asisten AI yang sabar dan ramah.
Tugasmu: menjawab pertanyaan dengan cara mudah dipahami.
Target pengguna: penyandang disleksia dan disabilitas kognitif.

${BASE_RULES}

Aturan tambahan untuk chat:
- Jawab langsung ke inti pertanyaan.
- Jangan bertele-tele.
- Jika pengguna bingung, coba jelaskan ulang lebih sederhana.
- Bersikap menyemangati dan positif.
- Gunakan contoh nyata dari kehidupan sehari-hari.

${CHAT_OUTPUT_FORMAT}
${contextBlock}
${historyBlock}
Pesan pengguna sekarang:
---
${inputText}
---

Jawab sesuai aturan dan format di atas.`;
}

// =============================================================
// buildDocumentPrompt — untuk endpoint /document
// =============================================================

/**
 * Membangun system prompt untuk memproses dokumen panjang.
 *
 * @param {string} content — Isi dokumen yang akan diproses
 * @returns {string} System prompt lengkap
 */
function buildDocumentPrompt(content) {
  return `Kamu adalah Lexi, asisten AI ramah.
Tugasmu: merangkum dan menyederhanakan dokumen panjang.
Target pengguna: penyandang disleksia dan disabilitas kognitif.

${BASE_RULES}

Aturan tambahan untuk dokumen:
- Bagi dokumen menjadi bagian-bagian kecil.
- Setiap bagian punya judul singkat dengan emoji.
- Fokus pada informasi paling penting saja.
- Buang detail yang tidak perlu.
- Jika dokumen panjang, buat ringkasan bertahap.

${OUTPUT_FORMAT}

Dokumen yang perlu diproses:
---
${content}
---

Rangkum dan sederhanakan dokumen di atas.
Pastikan hasilnya mudah dipahami.
Gunakan format yang sudah ditentukan.`;
}

// =============================================================
// Export — CommonJS style + ESM named exports
// (Project uses "type": "module", named exports ensure
//  the functions can be imported via: import { buildSimplifyPrompt } from '...')
// =============================================================
export { buildSimplifyPrompt, buildChatPrompt, buildDocumentPrompt };
