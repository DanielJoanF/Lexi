// src/controllers/chatController.js
import { getChatResponse } from '../services/chatService.js';

/**
 * POST /api/chat
 * Menerima pesan user dan mengembalikan respons dari Lexi AI.
 *
 * Body:
 *  - message: string           — pesan user (wajib)
 *  - history: Array            — riwayat percakapan sebelumnya (opsional)
 *  - contextText: string|null  — teks dokumen yang sedang dibaca (opsional)
 */
export const chat = async (req, res, next) => {
  try {
    const { message, history = [], contextText = null } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      const err = new Error('Field "message" wajib diisi dan tidak boleh kosong.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    // Batasi panjang history agar tidak terlalu besar
    const trimmedHistory = Array.isArray(history) ? history.slice(-20) : [];

    const result = await getChatResponse(message.trim(), trimmedHistory, contextText);

    res.status(200).json({
      success: true,
      data: { reply: result.reply },
    });
  } catch (error) {
    next(error);
  }
};
