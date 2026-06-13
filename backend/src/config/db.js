import mongoose from 'mongoose';

/**
 * connectDB — Menghubungkan aplikasi ke MongoDB menggunakan Mongoose.
 * URI koneksi diambil dari environment variable MONGODB_URI.
 */
const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`MongoDB Connection Error: ${error.message}`);
    console.log('Starting local in-memory MongoDB server as fallback...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(mongoUri);
      console.log(`MongoDB Connected (In-Memory Fallback): ${conn.connection.host}`);
    } catch (fallbackError) {
      console.error(`Local MongoDB Fallback Failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }

  // Event listener untuk koneksi terputus
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Attempting to reconnect...');
  });

  // Event listener untuk error koneksi setelah koneksi awal berhasil
  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB connection error: ${err.message}`);
  });
};

export default connectDB;
