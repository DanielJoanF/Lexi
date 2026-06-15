// src/controllers/chatController.js
import { callGemini } from '../services/geminiService.js';
import { buildChatPrompt } from '../services/promptBuilder.js';

/**
 * POST /api/chat
 * Menerima pesan user dan mengembalikan respons dari Lexi AI.
 *
 * Body:
 *  - message: string           — pesan user (wajib)
 *  - history: Array            — riwayat percakapan sebelumnya (opsional)
 */
export const chat = async (req, res, next) => {
  try {
    const { message, history = [], contextText = null } = req.body;

    // --- Validasi input ---
    if (!message || typeof message !== 'string' || !message.trim()) {
      const err = new Error('Field "message" wajib diisi dan tidak boleh kosong.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    // Batasi panjang history agar tidak terlalu besar
    const trimmedHistory = Array.isArray(history) ? history.slice(-20) : [];

    // --- Bangun prompt & panggil Gemini ---
    const prompt = buildChatPrompt(message.trim(), trimmedHistory, contextText);
    const { result, fromCache } = await callGemini(prompt);

    res.status(200).json({
      success: true,
      data: result,
      cached: fromCache,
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
