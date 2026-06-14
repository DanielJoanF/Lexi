import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  pengguna: {
    type: String,
    required: true,
    default: 'User_ID_114'
  },
  aksi: {
    type: String,
    required: true // Contoh: 'Unggah & Sederhanakan'
  },
  namaFile: {
    type: String,
    required: true
  },
  tipeFile: {
    type: String,
    enum: ['PDF', 'DOCX', 'Gambar'],
    required: true
  }
}, { 
  timestamps: true // Otomatis membuat kolom 'createdAt' & 'updatedAt' untuk filter rentang waktu
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
export default ActivityLog;