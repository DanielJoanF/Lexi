// src/routes/chatRoutes.js
import { Router } from 'express';
import { chat } from '../controllers/chatController.js';
import { chatLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/chat — pakai rate limiter terpisah dari simplify
router.post('/', chatLimiter, chat);

export default router;
