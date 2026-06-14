import rateLimit from 'express-rate-limit';

/**
 * apiLimiter — Rate limiter umum untuk semua endpoint API.
 * 100 request per 15 menit per IP.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100,
  standardHeaders: true, // Return rate limit info di header `RateLimit-*`
  legacyHeaders: false,  // Nonaktifkan header `X-RateLimit-*`
  message: {
    error: {
      message: 'Terlalu banyak request. Coba lagi dalam 15 menit.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

/**
 * simplifyLimiter — Rate limiter ketat untuk endpoint /api/text/simplify.
 * 10 request per 15 menit per IP (karena memanggil Gemini API).
 */
export const simplifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Batas penggunaan fitur simplifikasi tercapai. Coba lagi dalam 15 menit.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});

/**
 * chatLimiter — Rate limiter terpisah untuk endpoint /api/chat.
 * 30 request per 15 menit per IP (lebih longgar karena chat lebih ringan).
 */
export const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Kamu sudah terlalu banyak bertanya, istirahat dulu ya! Coba lagi dalam 15 menit.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
  },
});
