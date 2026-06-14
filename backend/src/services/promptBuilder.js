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
  "simplifiedText": "[Mulai dengan '🎯 Intinya:'. Berisi teks sederhana dan sertakan bagian '💡 Bayangkan seperti ini:' berisi analogi.]",
  "summary": [
    "[Gunakan emoji relevan di awal setiap poin, contoh: '🌱 Tumbuhan...']",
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
- Jawab dalam Bahasa Indonesia meskipun input dalam bahasa asing.`;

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
 * @returns {string} System prompt lengkap
 */
function buildChatPrompt(inputText, history = []) {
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

${OUTPUT_FORMAT}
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
// chunkText — Pecah teks panjang di batas kalimat/paragraf
// =============================================================

/**
 * Memecah teks panjang menjadi beberapa chunk yang lebih kecil.
 * Pemecahan dilakukan di batas paragraf (lebih disukai) atau batas kalimat.
 *
 * @param {string} text       — Teks asli yang akan dipecah
 * @param {number} maxChunkSize — Batas maksimum karakter per chunk (default: 4500)
 * @returns {string[]} Array dari chunk teks
 */
function chunkText(text, maxChunkSize = 4500) {
  // Jika teks masih muat dalam satu chunk, kembalikan langsung
  if (text.length <= maxChunkSize) return [text];

  const chunks = [];
  // Pecah dulu berdasarkan paragraf (baris kosong)
  const paragraphs = text.split(/\n\s*\n/);
  let currentChunk = '';

  for (const para of paragraphs) {
    const trimmedPara = para.trim();
    if (!trimmedPara) continue;

    // Jika satu paragraf saja sudah melebihi batas, pecah lagi per kalimat
    if (trimmedPara.length > maxChunkSize) {
      // Simpan chunk yang sedang berjalan dulu
      if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
        currentChunk = '';
      }
      // Pecah paragraf panjang per kalimat
      const sentences = trimmedPara.match(/[^.!?]+[.!?]+/g) || [trimmedPara];
      let sentenceChunk = '';
      for (const sentence of sentences) {
        if ((sentenceChunk + sentence).length > maxChunkSize) {
          if (sentenceChunk.trim()) chunks.push(sentenceChunk.trim());
          sentenceChunk = sentence;
        } else {
          sentenceChunk += ' ' + sentence;
        }
      }
      if (sentenceChunk.trim()) chunks.push(sentenceChunk.trim());
      continue;
    }

    // Jika menambah paragraf ini akan melebihi batas, simpan chunk lama
    if ((currentChunk + '\n\n' + trimmedPara).length > maxChunkSize) {
      if (currentChunk.trim()) chunks.push(currentChunk.trim());
      currentChunk = trimmedPara;
    } else {
      currentChunk = currentChunk ? currentChunk + '\n\n' + trimmedPara : trimmedPara;
    }
  }

  // Simpan sisa chunk terakhir
  if (currentChunk.trim()) chunks.push(currentChunk.trim());

  return chunks;
}

// =============================================================
// buildChunkSimplifyPrompt — untuk satu chunk dari teks panjang
// =============================================================

/**
 * Prompt untuk menyederhanakan satu chunk dari dokumen panjang.
 * Menghasilkan simplifiedText + summary + difficultWords per chunk.
 *
 * @param {string} chunkText  — Isi satu chunk
 * @param {number} chunkIndex — Indeks chunk (0-based)
 * @param {number} totalChunks — Total jumlah chunk
 * @returns {string}
 */
function buildChunkSimplifyPrompt(chunkText, chunkIndex, totalChunks) {
  const isLast = chunkIndex === totalChunks - 1;
  return `Kamu adalah Lexi, asisten AI ramah.
Tugasmu: sederhanakan bagian teks berikut agar mudah dibaca.
Target pengguna: penyandang disleksia dan disabilitas kognitif.

${BASE_RULES}

${OUTPUT_FORMAT}

Ini adalah bagian ${chunkIndex + 1} dari ${totalChunks} bagian dokumen.${isLast ? ' Ini adalah bagian terakhir.' : ''}

Teks yang perlu disederhanakan:
---
${chunkText}
---

Sederhanakan teks di atas sesuai aturan dan format.
Pastikan setiap kalimat maksimal 10 kata.`;
}

// =============================================================
// buildMergePrompt — gabungkan hasil dari semua chunk
// =============================================================

/**
 * Prompt untuk menggabungkan dan merangkum hasil dari semua chunk.
 * Dipanggil setelah semua chunk selesai diproses.
 *
 * @param {string[]} simplifiedChunks — Array hasil simplifiedText dari setiap chunk
 * @param {{ word: string, definition: string }[][]} allDifficultWords — Kata sulit dari semua chunk
 * @returns {string}
 */
function buildMergePrompt(simplifiedChunks, allDifficultWords) {
  const mergedText = simplifiedChunks.join('\n\n');
  // Flatten dan deduplicate kata sulit
  const allWords = allDifficultWords.flat();
  const seenWords = new Set();
  const uniqueWords = allWords.filter(({ word }) => {
    const key = word.toLowerCase();
    if (seenWords.has(key)) return false;
    seenWords.add(key);
    return true;
  }).slice(0, 10); // Maks 10 kata sulit gabungan

  const wordsText = uniqueWords.map(({ word, definition }) => `- ${word}: ${definition}`).join('\n');

  return `Kamu adalah Lexi, asisten AI ramah.
Berikut adalah teks yang sudah disederhanakan dari sebuah dokumen panjang (${simplifiedChunks.length} bagian):

---
${mergedText}
---

Kata-kata sulit yang sudah diidentifikasi:
${wordsText || '(tidak ada)'}

Tugasmu:
1. Buat "simplifiedText" berupa gabungan semua bagian di atas yang mengalir dengan baik. Pastikan tidak ada pengulangan. Mulai dengan "🎯 Intinya:".
2. Buat "summary" berupa 3-7 poin kunci UTAMA dari keseluruhan dokumen (bukan per bagian).
3. Sertakan "difficultWords" berisi kata-kata sulit dari daftar di atas (maks 7).

${OUTPUT_FORMAT}

Jawab sesuai format JSON di atas.`;
}

// =============================================================
// Export — CommonJS style + ESM named exports
// (Project uses "type": "module", named exports ensure
//  the functions can be imported via: import { buildSimplifyPrompt } from '...')
// =============================================================
export { buildSimplifyPrompt, buildChatPrompt, buildDocumentPrompt, chunkText, buildChunkSimplifyPrompt, buildMergePrompt };

