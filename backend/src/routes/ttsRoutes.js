// src/routes/ttsRoutes.js
import express from 'express';
import { synthesizeText, synthesizeTextDemo } from '../controllers/ttsController.js';
import { ttsLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Route untuk mengubah teks menjadi suara dengan rate limiter
router.post('/', ttsLimiter, synthesizeText);

// Route untuk demo suara Lexi
router.get('/demo', ttsLimiter, synthesizeTextDemo);

export default router;
