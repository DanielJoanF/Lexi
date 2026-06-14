/**
 * errorHandler — Global Express error-handling middleware.
 * Menangkap semua error dan mengembalikan response JSON yang konsisten.
 */
const errorHandler = (err, req, res, _next) => {
  // Log error detail ke console
  const isDev = process.env.NODE_ENV === 'development';
  console.error(`[Error] ${err.code || 'UNKNOWN'}: ${err.message}`);
  if (isDev && err.stack) {
    console.error(err.stack);
  }

  // Mapping error code → HTTP status code
  let statusCode;
  switch (err.code) {
    case 'VALIDATION_ERROR':
      statusCode = 400;
      break;

    case 'NOT_FOUND':
      statusCode = 404;
      break;

    case 'RATE_LIMIT_EXCEEDED':
      statusCode = 429;
      break;

    case 'GEMINI_SAFETY_BLOCK':
    case 'GEMINI_ERROR':
    case 'GEMINI_PARSE_ERROR':
    case 'GEMINI_INVALID_RESPONSE':
    case 'GEMINI_EMPTY_RESPONSE':
    case 'GEMINI_RATE_LIMIT':
      statusCode = 502;
      break;

    case 'GEMINI_TIMEOUT':
      statusCode = 504;
      break;

    case 'ALL_PROVIDERS_FAILED':
      statusCode = 503;
      break;

    default:
      statusCode = err.statusCode || 500;
  }

  res.status(statusCode).json({
    error: {
      message: err.message || 'Terjadi kesalahan pada server.',
      code: err.code || 'INTERNAL_SERVER_ERROR',
    },
  });
};

export default errorHandler;
