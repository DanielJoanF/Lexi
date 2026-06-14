import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';

// ===========================
// Konfigurasi Model Gemini
// ===========================
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MAX_TEXT_LENGTH = 5000;
const MIN_TEXT_LENGTH = 10;
const REQUEST_TIMEOUT_MS = 30_000; // 30 detik timeout

// Inisialisasi client Gemini — API key dari environment variable
const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);

/**
 * responseSchema — Structured output schema untuk Gemini API.
 * Memastikan response selalu dalam format JSON yang konsisten.
 */
const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    simplifiedText: {
      type: SchemaType.STRING,
      description: 'Teks yang sudah disederhanakan agar mudah dipahami',
    },
    summary: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: 'Ringkasan 3-5 poin kunci dari teks',
    },
    difficultWords: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          word: {
            type: SchemaType.STRING,
            description: 'Kata sulit dari teks asli',
          },
          definition: {
            type: SchemaType.STRING,
            description: 'Definisi sederhana dari kata tersebut',
          },
        },
        required: ['word', 'definition'],
      },
      description: '3-7 kata sulit beserta definisi sederhananya',
    },
  },
  required: ['simplifiedText', 'summary', 'difficultWords'],
};

/**
 * generateContentWithRetry — Helper untuk mengirim request ke Gemini API dengan retry & exponential backoff.
 * 
 * @param {string} modelName — Nama model Gemini
 * @param {string} prompt — Prompt teks yang dikirim
 * @param {object} schema — Schema output terstruktur
 * @param {object} options — Option object (seperti signal untuk AbortController)
 * @param {number} maxRetries — Jumlah maksimum percobaan
 */
async function generateContentWithRetry(modelName, prompt, schema, options, maxRetries = 3) {
  let attempt = 0;
  let delay = 1000; // Mulai dari 1 detik

  while (attempt < maxRetries) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });

      return await model.generateContent(
        { contents: [{ role: 'user', parts: [{ text: prompt }] }] },
        options
      );
    } catch (error) {
      attempt++;
      
      const isTransientError = 
        error.status === 503 || 
        error.status === 429 || 
        error.message?.includes('503') || 
        error.message?.includes('429') || 
        error.message?.includes('Service Unavailable') ||
        error.message?.includes('RESOURCE_EXHAUSTED');

      if (isTransientError && attempt < maxRetries) {
        console.warn(`[Gemini] Attempt ${attempt} failed with transient error: ${error.message}. Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      } else {
        throw error;
      }
    }
  }
}

/**
 * simplifyText — Mengirim teks ke Gemini API untuk disederhanakan.
 *
 * @param {string} rawText — Teks asli yang akan diproses
 * @param {string} language — Kode bahasa output (default: 'id' untuk Bahasa Indonesia)
 * @returns {Promise<{simplifiedText: string, summary: string[], difficultWords: {word: string, definition: string}[]}>}
 */
export async function simplifyText(rawText, language = 'id') {
  // --- Validasi panjang teks ---
  if (!rawText || typeof rawText !== 'string') {
    const err = new Error('Teks input wajib berupa string dan tidak boleh kosong.');
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const trimmedText = rawText.trim();

  if (trimmedText.length < MIN_TEXT_LENGTH) {
    const err = new Error(
      `Teks terlalu pendek. Minimal ${MIN_TEXT_LENGTH} karakter, Anda mengirim ${trimmedText.length} karakter.`
    );
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  if (trimmedText.length > MAX_TEXT_LENGTH) {
    const err = new Error(
      `Teks terlalu panjang. Maksimal ${MAX_TEXT_LENGTH} karakter, Anda mengirim ${trimmedText.length} karakter.`
    );
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const languageLabel = language === 'id' ? 'Bahasa Indonesia' : language;

  const prompt = `Kamu adalah asisten AI yang membantu menyederhanakan teks agar mudah dipahami oleh anak sekolah dan orang dengan kesulitan membaca (disleksia).

Berikut adalah teks yang perlu kamu proses. Jawab dalam ${languageLabel}:

---
${trimmedText}
---

Tugas kamu:
1. **Sederhanakan teks** di atas menjadi kalimat-kalimat pendek dan mudah dipahami, tanpa mengubah makna inti. Gunakan kata-kata sederhana.
2. **Buat ringkasan** berupa 3 sampai 5 poin kunci dari teks tersebut.
3. **Identifikasi 3 sampai 7 kata sulit** yang ada di teks asli, dan berikan definisi sederhananya (sesuai level bahasa anak sekolah dasar/menengah).`;

  // --- Kirim request ke Gemini dengan timeout, retry, & fallback ---
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let result;
    try {
      result = await generateContentWithRetry(GEMINI_MODEL, prompt, responseSchema, { signal: controller.signal }, 3);
    } catch (error) {
      // Jika model utama gagal karena transient error (503/429), dan model utama bukan gemini-2.0-flash, coba fallback ke gemini-2.0-flash
      const isTransientError = 
        error.status === 503 || 
        error.status === 429 || 
        error.message?.includes('503') || 
        error.message?.includes('429') || 
        error.message?.includes('Service Unavailable') ||
        error.message?.includes('RESOURCE_EXHAUSTED');
        
      if (isTransientError && GEMINI_MODEL !== 'gemini-2.5-flash-lite') {
        console.warn(`[Gemini] Primary model ${GEMINI_MODEL} failed. Falling back to gemini-2.5-flash-lite...`);
        result = await generateContentWithRetry('gemini-2.5-flash-lite', prompt, responseSchema, { signal: controller.signal }, 2);
      } else {
        throw error;
      }
    }

    clearTimeout(timeoutId);

    const response = result.response;

    // --- Cek safety filter / finish reason ---
    const candidate = response.candidates?.[0];
    if (!candidate) {
      const err = new Error(
        'Gemini API tidak mengembalikan hasil. Kemungkinan konten diblokir oleh safety filter.'
      );
      err.code = 'GEMINI_SAFETY_BLOCK';
      throw err;
    }

    if (candidate.finishReason === 'SAFETY') {
      const err = new Error(
        'Konten diblokir oleh Gemini safety filter. Coba kirim teks yang berbeda.'
      );
      err.code = 'GEMINI_SAFETY_BLOCK';
      throw err;
    }

    if (candidate.finishReason !== 'STOP') {
      const err = new Error(
        `Gemini API menghentikan proses dengan alasan: ${candidate.finishReason}`
      );
      err.code = 'GEMINI_ERROR';
      throw err;
    }

    // --- Parse JSON response (defensif meski sudah JSON mode) ---
    const responseText = response.text();

    if (!responseText) {
      const err = new Error('Gemini API mengembalikan response kosong.');
      err.code = 'GEMINI_EMPTY_RESPONSE';
      throw err;
    }

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (parseError) {
      const err = new Error(
        `Gagal mem-parse response JSON dari Gemini: ${parseError.message}`
      );
      err.code = 'GEMINI_PARSE_ERROR';
      throw err;
    }

    // --- Validasi struktur response ---
    if (!parsed.simplifiedText || !Array.isArray(parsed.summary) || !Array.isArray(parsed.difficultWords)) {
      const err = new Error(
        'Response dari Gemini tidak sesuai format yang diharapkan (missing required fields).'
      );
      err.code = 'GEMINI_INVALID_RESPONSE';
      throw err;
    }

    return {
      simplifiedText: parsed.simplifiedText,
      summary: parsed.summary,
      difficultWords: parsed.difficultWords,
    };
  } catch (error) {
    clearTimeout(timeoutId);

    // Re-throw jika sudah error custom kita
    if (error.code && error.code.startsWith('GEMINI_') || error.code === 'VALIDATION_ERROR') {
      throw error;
    }

    // Tangani timeout (AbortError)
    if (error.name === 'AbortError') {
      const err = new Error(
        `Request ke Gemini API timeout setelah ${REQUEST_TIMEOUT_MS / 1000} detik. Coba lagi nanti.`
      );
      err.code = 'GEMINI_TIMEOUT';
      throw err;
    }

    // Tangani error rate limit dari Gemini (HTTP 429)
    if (error.status === 429 || error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED')) {
      const err = new Error(
        'Gemini API rate limit tercapai. Tunggu beberapa saat dan coba lagi.'
      );
      err.code = 'GEMINI_RATE_LIMIT';
      throw err;
    }

    // Error umum dari Gemini API
    const err = new Error(`Gemini API error: ${error.message}`);
    err.code = 'GEMINI_ERROR';
    throw err;
  }
}
