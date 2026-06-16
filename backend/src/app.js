import express from 'express';
import corsMiddleware from './middleware/cors.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';
import textRoutes from './routes/textRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import ttsRoutes from './routes/ttsRoutes.js';
import { adminAuth } from './middleware/adminAuth.js';


const app = express();

// ===========================
// Global Middleware
// ===========================
app.use(corsMiddleware);
app.use(express.json({ limit: '5mb' })); // Limit body size untuk teks panjang
app.use(apiLimiter);

// ===========================
// Health Check
// ===========================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// ===========================
// Routes
// ===========================
app.use('/api/text', textRoutes);
app.use('/api/documents', adminAuth, documentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminAuth, adminRoutes);
app.use('/api/tts', ttsRoutes);


// ===========================
// 404 Handler — Route yang tidak ditemukan
// ===========================
app.use((req, res, next) => {
  const err = new Error(`Route ${req.method} ${req.originalUrl} tidak ditemukan.`);
  err.code = 'NOT_FOUND';
  next(err);
});

// ===========================
// Global Error Handler (harus terakhir)
// ===========================
app.use(errorHandler);

export default app;
