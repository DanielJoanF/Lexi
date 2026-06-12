import { Router } from 'express';
import { simplify } from '../controllers/textController.js';
import { simplifyLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// POST /api/text/simplify — Rate-limited karena memanggil Gemini API
router.post('/simplify', simplifyLimiter, simplify);

export default router;
