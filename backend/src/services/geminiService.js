// src/services/geminiService.js
// ============================================================
// Service untuk menangani Gemini API
// Fitur: Multi-Key Rotation, In-Memory Caching, Retry & Fallback
//        + Groq Fallback jika semua Gemini key 429
// ============================================================

import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { createHash } from 'crypto';
import SystemConfig from '../models/SystemConfig.js';

// ===========================
// Konfigurasi Model Gemini
// ===========================
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MAX_TEXT_LENGTH = 5000;
const MIN_TEXT_LENGTH = 10;
const REQUEST_TIMEOUT_MS = 30_000; // 30 detik timeout

// ===========================
// Konfigurasi Groq Fallback
// ===========================
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama3-8b-8192';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MAX_TOKENS = 1024;

// ===========================
// Multi-Key Rotation
// ===========================

/**
 * Baca semua Gemini API key dari environment variables.
 * Mendukung GEMINI_KEY_1 .. GEMINI_KEY_4, ditambah fallback ke AI_API_KEY.
 */
function loadApiKeys() {
  const keys = [];
  for (let i = 1; i <= 4; i++) {
    const key = process.env[`GEMINI_KEY_${i}`];
    if (key && key.trim()) {
      keys.push(key.trim());
    }
  }
  // Fallback: jika tidak ada GEMINI_KEY_*, gunakan AI_API_KEY
  if (keys.length === 0 && process.env.AI_API_KEY) {
    keys.push(process.env.AI_API_KEY.trim());
  }
  return keys;
}

const API_KEYS = loadApiKeys();
let currentKeyIndex = 0;

/**
 * Dapatkan key berikutnya secara round-robin.
 */
function getNextKey() {
  if (API_KEYS.length === 0) {
    throw new Error('Tidak ada API key Gemini yang dikonfigurasi. Set GEMINI_KEY_1..4 atau AI_API_KEY di .env');
  }
  const key = API_KEYS[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
  return key;
}

/**
 * Buat instance GoogleGenerativeAI dengan key tertentu.
 */
function createClient(apiKey) {
  return new GoogleGenerativeAI(apiKey);
}

// ===========================
// In-Memory Cache
// ===========================
const CACHE_TTL_MS = 60 * 60 * 1000; // 60 menit
const CACHE_MAX_ENTRIES = 100;

/** @type {Map<string, { data: any, createdAt: number }>} */
const cache = new Map();

/**
 * Buat cache key dari input text menggunakan MD5 hash.
 * @param {string} text
 * @returns {string}
 */
function makeCacheKey(text) {
  return createHash('md5').update(text).digest('hex');
}

/**
 * Ambil entry dari cache jika masih valid (belum expired).
 * @param {string} key
 * @returns {any|null}
 */
function cacheGet(key) {
  const entry = cache.get(key);
  if (!entry) return null;

  // Cek TTL
  if (Date.now() - entry.createdAt > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

/**
 * Simpan entry ke cache. Jika penuh, hapus yang paling lama (FIFO).
 * @param {string} key
 * @param {any} data
 */
function cacheSet(key, data) {
  // Evict FIFO jika sudah penuh
  if (cache.size >= CACHE_MAX_ENTRIES && !cache.has(key)) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, createdAt: Date.now() });
}

// ===========================
// Response Schema
// ===========================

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

// ===========================
// Core: Generate with Retry + Key Rotation
// ===========================

/**
 * Cek apakah error bersifat transient (bisa di-retry).
 */
function isTransientError(error) {
  return (
    error.status === 503 ||
    error.status === 429 ||
    error.message?.includes('503') ||
    error.message?.includes('429') ||
    error.message?.includes('Service Unavailable') ||
    error.message?.includes('RESOURCE_EXHAUSTED')
  );
}

/**
 * Cek apakah error merupakan rate limit (429).
 * (Termasuk 400 sementara untuk testing fallback dengan FAKE_KEY)
 */
function isRateLimitError(error) {
  return (
    error.status === 429 ||
    error.status === 400 ||
    error.message?.includes('429') ||
    error.message?.includes('400') ||
    error.message?.includes('RESOURCE_EXHAUSTED') ||
    error.message?.includes('API key not valid')
  );
}

/**
 * generateContentWithRotation — Kirim request ke Gemini API dengan:
 * - Multi-key rotation (round-robin)
 * - Auto-skip ke key berikutnya saat 429
 * - Retry dengan exponential backoff untuk transient errors
 *
 * @param {string} modelName — Nama model Gemini
 * @param {string} prompt — Prompt teks yang dikirim
 * @param {object} schema — Schema output terstruktur
 * @param {object} options — Option object (seperti signal untuk AbortController)
 * @param {number} maxRetries — Jumlah maksimum percobaan per key
 * @returns {Promise<{ apiResult: object, usedKeyIndex: number }>}
 */
async function generateContentWithRotation(modelName, prompt, schema, options, maxRetries = 3) {
  const totalKeys = API_KEYS.length;
  let keysAttempted = 0;

  while (keysAttempted < totalKeys) {
    const apiKey = getNextKey();
    const keyIndex = currentKeyIndex === 0 ? totalKeys : currentKeyIndex;
    const keyLabel = `KEY_${keyIndex}`;
    const keyPreview = apiKey.slice(-6);
    const genAI = createClient(apiKey);

    console.log(`[GEMINI KEY ROTATION] pakai key index: ${keyIndex - 1}`);
    console.log(`[AI KEY] Menggunakan ${keyLabel} (***${keyPreview}) — total ${totalKeys} key tersedia`);

    if (keysAttempted > 0) {
      console.log(`[KEY ROTATION] Pindah ke ${keyLabel}`);
    }

    let attempt = 0;
    let delay = 1000;

    while (attempt < maxRetries) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: schema,
          },
        });

        const apiResult = await model.generateContent(
          { contents: [{ role: 'user', parts: [{ text: prompt }] }] },
          options
        );

        return { apiResult, usedKeyIndex: keyIndex - 1 }; // 0-based index
      } catch (error) {
        attempt++;

        // Jika rate limited (429), skip langsung ke key berikutnya
        if (isRateLimitError(error)) {
          console.log(`[RATE LIMITED] ${keyLabel} terkena rate limit (429)`);
          break; // Keluar dari retry loop, pindah ke key berikutnya
        }

        // Untuk transient error lain (503), retry dengan backoff
        if (isTransientError(error) && attempt < maxRetries) {
          console.warn(
            `[Gemini] ${keyLabel} attempt ${attempt} failed: ${error.message}. Retrying in ${delay}ms...`
          );
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2;
        } else {
          throw error;
        }
      }
    }

    keysAttempted++;
  }

  // Semua key habis
  const err = new Error('Semua AI key sedang sibuk, coba lagi dalam beberapa menit');
  err.code = 'GEMINI_ALL_KEYS_EXHAUSTED';
  throw err;
}

// ===========================
// Groq Fallback
// ===========================

/**
 * callGroqFallback — Panggil Groq API sebagai fallback ketika semua Gemini key terkena 429.
 * Menggunakan format OpenAI Chat API (Groq kompatibel).
 *
 * @param {string} prompt — Prompt yang akan dikirim
 * @param {boolean} useCache — Apakah menggunakan cache
 * @returns {Promise<{ result: any, fromCache: boolean, provider: string, keyIndex: number }>}
 */
async function callGroqFallback(prompt, useCache = true) {
  if (!GROQ_API_KEY) {
    const err = new Error(
      'Groq API key tidak dikonfigurasi. Set GROQ_API_KEY di .env untuk mengaktifkan fallback.'
    );
    err.code = 'GROQ_NOT_CONFIGURED';
    throw err;
  }

  console.log('[FALLBACK GROQ] semua Gemini key 429, beralih ke Groq');

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content: 'Kamu WAJIB menjawab dalam format JSON yang valid. Jangan tambahkan teks di luar JSON. Jangan gunakan markdown code block. Langsung tulis JSON saja.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: GROQ_MAX_TOKENS,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error');
      const err = new Error(`Groq API error (${response.status}): ${errorBody}`);
      err.code = 'GROQ_API_ERROR';
      throw err;
    }

    const data = await response.json();

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      const err = new Error('Groq API mengembalikan response kosong.');
      err.code = 'GROQ_EMPTY_RESPONSE';
      throw err;
    }

    console.log('[GROQ SUCCESS] response diterima dari Groq');

    // Coba parse sebagai JSON agar konsisten dengan Gemini
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      // Jika gagal parse JSON, bungkus teks mentah
      parsed = content;
    }

    // --- Simpan ke cache ---
    if (useCache) {
      const cacheKey = makeCacheKey(prompt);
      cacheSet(cacheKey, parsed);
    }

    return { result: parsed, fromCache: false, provider: 'groq', keyIndex: 0 };
  } catch (error) {
    // Re-throw jika sudah error custom kita
    if (error.code && (error.code.startsWith('GROQ_'))) {
      throw error;
    }

    const err = new Error(`Groq fallback gagal: ${error.message}`);
    err.code = 'GROQ_API_ERROR';
    throw err;
  }
}

// ===========================
// callGemini — Generic Caller
// ===========================

/**
 * callGemini — Fungsi generik untuk memanggil Gemini API.
 * Mendukung caching, key rotation, retry, dan Groq fallback.
 *
 * @param {string} prompt — Prompt yang akan dikirim ke Gemini
 * @param {object} [opts] — Opsi tambahan
 * @param {string} [opts.model] — Model yang digunakan (default dari env)
 * @param {object} [opts.schema] — Response schema (default: responseSchema)
 * @param {number} [opts.timeoutMs] — Timeout dalam ms (default: 30000)
 * @param {boolean} [opts.useCache] — Aktifkan caching (default: true)
 * @returns {Promise<{ result: any, fromCache: boolean, provider: string, keyIndex: number }>}
 */
async function callGemini(prompt, opts = {}) {
  const {
    model = GEMINI_MODEL,
    schema = responseSchema,
    timeoutMs = REQUEST_TIMEOUT_MS,
    useCache = true,
  } = opts;

  // --- Load dynamic settings from Database ---
  let dbConfig = null;
  try {
    dbConfig = await SystemConfig.getOrCreate();
  } catch (err) {
    console.error('[SETTINGS LOAD ERROR] Gagal memuat SystemConfig, menggunakan default:', err.message);
  }

  const activeUseCache = dbConfig ? dbConfig.enableCaching : useCache;
  const primaryProvider = dbConfig ? dbConfig.primaryProvider : 'Gemini';
  const fallbackProvider = dbConfig ? dbConfig.fallbackProvider : 'Groq';
  const maxOutputLength = dbConfig ? dbConfig.maxOutputLength : 2000;

  // Append length constraint to prompt if config is loaded
  let finalPrompt = prompt;
  if (dbConfig && maxOutputLength) {
    finalPrompt = `${prompt}\n\nCatatan tambahan: Kalimat penyederhanaan harus padat, jelas, dan total output tidak boleh melebihi ${maxOutputLength} kata.`;
  }

  // --- Cek cache ---
  if (activeUseCache) {
    const cacheKey = makeCacheKey(finalPrompt);
    const cached = cacheGet(cacheKey);
    if (cached) {
      console.log('[CACHE HIT] Menggunakan hasil dari cache');
      return { result: cached, fromCache: true, provider: primaryProvider.toLowerCase(), keyIndex: -1 };
    }
  }

  // --- Jika Primary Provider adalah Groq, panggil Groq secara langsung ---
  if (primaryProvider === 'Groq') {
    return await callGroqFallback(finalPrompt, activeUseCache);
  }

  // --- Kirim request ke Gemini ---
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let rotationResult;

    try {
      rotationResult = await generateContentWithRotation(
        model, finalPrompt, schema,
        { signal: controller.signal },
        3
      );
    } catch (error) {
      // Jika semua key 429, fallback ke provider cadangan (Groq atau model lite)
      if (error.code === 'GEMINI_ALL_KEYS_EXHAUSTED') {
        clearTimeout(timeoutId);
        
        // Cek apakah fallback provider adalah Groq
        if (fallbackProvider === 'Groq') {
          try {
            return await callGroqFallback(finalPrompt, activeUseCache);
          } catch (groqError) {
            console.log('[ALL FAILED] semua provider gagal');
            const err = new Error(
              'Layanan AI sedang sibuk. Silakan coba lagi dalam beberapa menit.'
            );
            err.code = 'ALL_PROVIDERS_FAILED';
            throw err;
          }
        } else {
          console.log('[ALL FAILED] Gemini exhausted dan fallback dinonaktifkan/tidak tersedia');
          throw error;
        }
      }

      // Fallback ke model lite jika model utama gagal (transient error selain 429)
      if (isTransientError(error) && model !== 'gemini-2.5-flash-lite') {
        console.warn(`[Gemini] Primary model ${model} failed. Falling back to gemini-2.5-flash-lite...`);
        try {
          rotationResult = await generateContentWithRotation(
            'gemini-2.5-flash-lite', finalPrompt, schema,
            { signal: controller.signal },
            2
          );
        } catch (liteError) {
          // Jika model lite juga kehabisan key, fallback ke Groq
          if (liteError.code === 'GEMINI_ALL_KEYS_EXHAUSTED') {
            clearTimeout(timeoutId);
            if (fallbackProvider === 'Groq') {
              return await callGroqFallback(finalPrompt, activeUseCache);
            }
            throw liteError;
          }
          throw liteError;
        }
      } else {
        throw error;
      }
    }

    clearTimeout(timeoutId);

    const { apiResult, usedKeyIndex } = rotationResult;
    const response = apiResult.response;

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

    // --- Parse JSON response ---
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

    // --- Simpan ke cache ---
    if (activeUseCache) {
      const cacheKey = makeCacheKey(finalPrompt);
      cacheSet(cacheKey, parsed);
    }

    return { result: parsed, fromCache: false, provider: 'gemini', keyIndex: usedKeyIndex };
  } catch (error) {
    clearTimeout(timeoutId);

    // Re-throw jika sudah error custom kita (Gemini, Groq, atau All Providers)
    if (
      error.code &&
      (error.code.startsWith('GEMINI_') ||
        error.code.startsWith('GROQ_') ||
        error.code === 'VALIDATION_ERROR' ||
        error.code === 'ALL_PROVIDERS_FAILED')
    ) {
      throw error;
    }

    // Tangani timeout (AbortError)
    if (error.name === 'AbortError') {
      const err = new Error(
        `Request ke Gemini API timeout setelah ${timeoutMs / 1000} detik. Coba lagi nanti.`
      );
      err.code = 'GEMINI_TIMEOUT';
      throw err;
    }

    // Tangani error rate limit dari Gemini (HTTP 429) — coba Groq
    if (isRateLimitError(error)) {
      if (fallbackProvider === 'Groq') {
        try {
          return await callGroqFallback(finalPrompt, activeUseCache);
        } catch {
          console.log('[ALL FAILED] semua provider gagal');
          const err = new Error(
            'Layanan AI sedang sibuk. Silakan coba lagi dalam beberapa menit.'
          );
          err.code = 'ALL_PROVIDERS_FAILED';
          throw err;
        }
      }
    }

    // Error umum dari Gemini API
    const err = new Error(`Gemini API error: ${error.message}`);
    err.code = 'GEMINI_ERROR';
    throw err;
  }
}

// ===========================
// simplifyText — Backward-compatible wrapper
// ===========================

/**
 * simplifyText — Mengirim teks ke Gemini API untuk disederhanakan.
 * Wrapper yang mempertahankan API lama agar tidak break import yang ada.
 *
 * @param {string} rawText — Teks asli yang akan diproses
 * @param {string} language — Kode bahasa output (default: 'id' untuk Bahasa Indonesia)
 * @returns {Promise<{simplifiedText: string, summary: string[], difficultWords: {word: string, definition: string}[]}>}
 */
async function simplifyText(rawText, language = 'id') {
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

  // --- Panggil callGemini (sudah include cache + rotation + Groq fallback) ---
  const { result: parsed } = await callGemini(prompt);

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
}

// ===========================
// Export
// ===========================
export { callGemini, simplifyText };
