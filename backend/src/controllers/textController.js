import { simplifyText } from '../services/geminiService.js';

/**
 * POST /api/text/simplify
 * Menerima teks mentah, mengirimnya ke Gemini API untuk disederhanakan,
 * dan mengembalikan hasil simplifikasi, ringkasan, serta kata-kata sulit.
 */
export const simplify = async (req, res, next) => {
  try {
    const { text, language } = req.body;

    if (!text) {
      const err = new Error('Field "text" wajib diisi dalam request body.');
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    const result = await simplifyText(text, language);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
