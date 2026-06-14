// src/controllers/textController.js
import { callGemini } from '../services/geminiService.js';
import { buildSimplifyPrompt } from '../services/promptBuilder.js';
import Document from '../models/Document.js';

const MAX_INPUT_LENGTH = 5000;

/**
 * POST /api/text/simplify
 * Menerima teks mentah, mengirimnya ke Gemini API untuk disederhanakan,
 * lalu otomatis menyimpan hasil ke database, dan mengembalikan hasilnya.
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

    if (text.length > MAX_INPUT_LENGTH) {
      const err = new Error(
        `Teks terlalu panjang. Maksimal ${MAX_INPUT_LENGTH} karakter, Anda mengirim ${text.length} karakter.`
      );
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    // --- Bangun prompt & panggil Gemini ---
    const prompt = buildSimplifyPrompt(text.trim());
    const { result, fromCache, provider } = await callGemini(prompt);

    const processingTime = Date.now() - startTime;

    // Auto-save hasil AI ke database
    const docTitle = title || text.trim().slice(0, 60) + (text.trim().length > 60 ? '...' : '');
    const saved = await Document.create({
      title: docTitle,
      originalText: text,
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
      provider,
      cached: fromCache,
      processingTime,
    });
  } catch (error) {
    // Jika error dari Gemini, return pesan ramah dalam Bahasa Indonesia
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
