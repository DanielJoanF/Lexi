import 'dotenv/config';
import app from './src/app.js';
import connectDB from './src/config/db.js';

const PORT = process.env.PORT || 5000;

// ===========================
// Start Server
// ===========================
const startServer = async () => {
  // 1. Koneksi ke database
  await connectDB();

  // 2. Jalankan Express server
  const server = app.listen(PORT, () => {
    console.log(`🚀 Lexi Backend running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
  });

  // ===========================
  // Graceful Shutdown Handlers
  // ===========================

  // Tangani unhandled promise rejection (misal: koneksi DB tiba-tiba putus)
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    // Tutup server dengan graceful, lalu exit
    server.close(() => {
      process.exit(1);
    });
  });

  // Tangani uncaught exception (error fatal yang tidak tertangkap)
  process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    server.close(() => {
      process.exit(1);
    });
  });

  // Tangani SIGTERM (misal: dari Docker/cloud platform)
  process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received. Shutting down gracefully...');
    server.close(() => {
      process.exit(0);
    });
  });
};

startServer();
