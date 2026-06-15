import mongoose from 'mongoose';

const { Schema } = mongoose;

const systemConfigSchema = new Schema({
  siteName: {
    type: String,
    default: 'SiBaca Admin',
    trim: true,
  },
  maxUploadSize: {
    type: Number,
    default: 10, // dalam MB
  },
  allowedFormats: {
    type: [String],
    default: ['PDF', 'PNG', 'JPG', 'DOCX', 'TXT'],
  },
  primaryProvider: {
    type: String,
    default: 'Gemini',
    enum: ['Gemini', 'Groq', 'OpenAI'],
  },
  fallbackProvider: {
    type: String,
    default: 'Groq',
    enum: ['Gemini', 'Groq', 'OpenAI', 'Disabled'],
  },
  maxOutputLength: {
    type: Number,
    default: 2000,
  },
  enableCaching: {
    type: Boolean,
    default: true,
  },
  theme: {
    type: String,
    default: 'Terang',
  },
  accentColor: {
    type: String,
    default: '#FFD166',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Pastikan selalu ada satu entri pengaturan global
systemConfigSchema.statics.getOrCreate = async function () {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

// Update updatedAt sebelum menyimpan
systemConfigSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const SystemConfig = mongoose.model('SystemConfig', systemConfigSchema);

export default SystemConfig;
