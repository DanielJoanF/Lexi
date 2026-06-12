const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const documentRoutes = require('./routes/documentRoutes');
const textRoutes = require('./routes/textRoutes');

// Import middleware
const { corsMiddleware } = require('./middleware/cors');
const { errorHandler } = require('./middleware/errorHandler');
const { rateLimiter } = require('./middleware/rateLimiter');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(rateLimiter);

// Routes
app.use('/api/documents', documentRoutes);
app.use('/api/text', textRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint tidak ditemukan',
    path: req.path,
    method: req.method,
  });
});

// Error Handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`  - Documents: http://localhost:${PORT}/api/documents`);
  console.log(`  - Text Processing: http://localhost:${PORT}/api/text`);
  console.log(`  - Health Check: http://localhost:${PORT}/health`);
});

module.exports = app;