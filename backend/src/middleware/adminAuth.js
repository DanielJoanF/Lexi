import dotenv from 'dotenv';
dotenv.config();

/**
 * Middleware untuk mengamankan route admin dan internal.
 * Memeriksa header x-admin-username dan x-admin-password.
 */
export const adminAuth = (req, res, next) => {
  // Ambil kredensial yang valid dari env (dengan fallback)
  const validUser = process.env.ADMIN_USERNAME || process.env.NEXT_PUBLIC_ADMIN_USERNAME || 'admin';
  const validPass = process.env.ADMIN_PASSWORD || process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'adminganteng';

  // Ambil kredensial dari request headers
  const reqUser = req.headers['x-admin-username'];
  const reqPass = req.headers['x-admin-password'];

  if (reqUser === validUser && reqPass === validPass) {
    return next();
  }

  // Jika tidak valid
  res.status(401).json({
    success: false,
    error: 'Unauthorized',
    message: 'Akses ditolak: Kredensial admin tidak valid atau tidak ditemukan.'
  });
};
