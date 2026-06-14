// src/controllers/textController.js
import { callGemini } from '../services/geminiService.js';
import { buildSimplifyPrompt, chunkText, buildChunkSimplifyPrompt, buildMergePrompt } from '../services/promptBuilder.js';
import Document from '../models/Document.js';

const MAX_INPUT_LENGTH = 50_000;  // Maks total teks yang diterima
const CHUNK_SIZE = 4500;          // Ukuran maksimum per chunk sebelum dikirim ke AI
const SINGLE_CALL_LIMIT = 5000;  // Di bawah batas ini, proses langsung (1 call saja)

/**
 * POST /api/text/simplify
 * Menerima teks mentah, mengirimnya ke Gemini API untuk disederhanakan.
 * Untuk teks panjang (>SINGLE_CALL_LIMIT), teks dipecah menjadi chunk-chunk
 * yang diproses secara paralel, kemudian hasilnya digabungkan.
 */
export const simplify = async (req, res, next) => {
  const startTime = Date.now();

  try {
    const { text, language, title } = req.body;

    // --- Validasi input ---
    if (!text || typeof text !== 'string' || !text.trim()) {
      const err = new Error('Field "text" wajib diisi dalam request body.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const trimmedText = text.trim();

    if (trimmedText.length > MAX_INPUT_LENGTH) {
      const err = new Error(
        `Teks terlalu panjang. Maksimal ${MAX_INPUT_LENGTH.toLocaleString()} karakter, Anda mengirim ${trimmedText.length.toLocaleString()} karakter.`
      );
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    let result;

    if (trimmedText.length <= SINGLE_CALL_LIMIT) {
      // ─── Jalur cepat: teks pendek, proses langsung ────────────────────────
      const prompt = buildSimplifyPrompt(trimmedText);
      const { result: r } = await callGemini(prompt);
      result = r;
    } else {
      // ─── Jalur chunking: teks panjang ─────────────────────────────────────
      console.log(`[CHUNKING] Teks ${trimmedText.length} karakter → dipecah dengan chunk size ${CHUNK_SIZE}`);
      const chunks = chunkText(trimmedText, CHUNK_SIZE);
      console.log(`[CHUNKING] ${chunks.length} chunk akan diproses paralel`);

      // Proses semua chunk secara paralel
      const chunkResults = await Promise.all(
        chunks.map(async (chunk, idx) => {
          const prompt = buildChunkSimplifyPrompt(chunk, idx, chunks.length);
          const { result: r } = await callGemini(prompt, { useCache: false });
          console.log(`[CHUNKING] Chunk ${idx + 1}/${chunks.length} selesai`);
          return r;
        })
      );

      if (chunks.length === 1) {
        // Hanya 1 chunk, tidak perlu merge
        result = chunkResults[0];
      } else {
        // Gabungkan hasil semua chunk menjadi satu
        const simplifiedChunks = chunkResults.map(r => r.simplifiedText || '');
        const allDifficultWords = chunkResults.map(r => r.difficultWords || []);
        // Kumpulkan summary dari setiap chunk untuk dikirim ke merge prompt
        const allSummaryPoints = chunkResults.flatMap(r => r.summary || []);

        const mergePrompt = buildMergePrompt(simplifiedChunks, allDifficultWords);
        const { result: merged } = await callGemini(mergePrompt, { useCache: false });

        // Jika merge berhasil, gunakan hasilnya; fallback ke gabungan manual
        result = {
          simplifiedText: merged.simplifiedText || simplifiedChunks.join('\n\n'),
          summary: merged.summary?.length ? merged.summary : allSummaryPoints.slice(0, 7),
          difficultWords: merged.difficultWords?.length
            ? merged.difficultWords
            : allDifficultWords.flat().slice(0, 7),
        };
      }
    }

    const processingTime = Date.now() - startTime;

    // Auto-save hasil AI ke database
    const docTitle = title || trimmedText.slice(0, 60) + (trimmedText.length > 60 ? '...' : '');
    const saved = await Document.create({
      title: docTitle,
      originalText: trimmedText,
      simplifiedText: result.simplifiedText,
      summary: result.summary,
      difficultWords: result.difficultWords,
    });

    res.status(200).json({
      success: true,
      data: {
        ...result,
        documentId: saved._id,
      },
      processingTime,
    });
  } catch (error) {
    if (error.code && error.code.startsWith('GEMINI_')) {
      return res.status(502).json({
        success: false,
        error: 'Maaf, layanan AI sedang mengalami gangguan. Silakan coba lagi dalam beberapa saat.',
        detail: error.message,
      });
    }
    next(error);
  }
};
