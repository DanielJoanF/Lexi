import { simplifyText } from '../services/geminiService.js';
import Document from '../models/Document.js';

/**
 * POST /api/text/simplify
 * Menerima teks mentah, mengirimnya ke Gemini API untuk disederhanakan,
 * lalu otomatis menyimpan hasil ke database, dan mengembalikan hasilnya.
 */
export const simplify = async (req, res, next) => {
  try {
    const { text, language, title } = req.body;

    if (!text) {
      const err = new Error('Field "text" wajib diisi dalam request body.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const result = await simplifyText(text, language);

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
    });
  } catch (error) {
    next(error);
  }
};
