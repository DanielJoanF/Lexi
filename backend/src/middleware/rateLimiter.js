const rateLimit = require('express-rate-limit');

/**
 * Rate limiter untuk mencegah abuse
 * 15 request per 15 menit per IP
 */
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: process.env.RATE_LIMIT_MAX || 100, // Max requests per windowMs
  message: 'Terlalu banyak request dari IP ini, silakan coba lagi nanti.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting untuk health check
    return req.path === '/health';
  },
});

module.exports = {
  rateLimiter,
};
