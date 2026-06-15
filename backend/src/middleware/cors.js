import cors from 'cors';

/**
 * corsMiddleware — Konfigurasi CORS.
 * Mendukung multiple origin dari string CLIENT_ORIGIN (pisahkan dengan koma).
 */
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim());

const isWildcard = allowedOrigins.includes('*');

const corsMiddleware = cors({
  origin: function (origin, callback) {
    // Izinkan semua origin jika CLIENT_ORIGIN=*
    if (isWildcard) {
      callback(null, true);
      return;
    }
    // Izinkan request tanpa origin (seperti dari curl/postman) atau jika origin ada dalam daftar
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Origin tidak diizinkan oleh CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: !isWildcard,
});

export default corsMiddleware;
