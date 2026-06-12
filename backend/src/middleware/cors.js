import cors from 'cors';

/**
 * corsMiddleware — Konfigurasi CORS.
 * Allow origin hanya dari CLIENT_ORIGIN (env variable), bukan wildcard.
 */
const corsMiddleware = cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'DELETE'],
  credentials: true,
});

export default corsMiddleware;
