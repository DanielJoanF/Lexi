// src/routes/chatRoutes.js
import { Router } from 'express';
import { chat } from '../controllers/chatController.js';
import { simplifyLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/chat — pakai rate limiter yang sama dengan simplify
router.post('/', simplifyLimiter, chat);

export default router;
