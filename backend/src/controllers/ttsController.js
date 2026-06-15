// src/controllers/ttsController.js
import { synthesizeSpeech } from '../services/elevenLabsService.js';

/**
 * Helper to clean text before sending to ElevenLabs
 * Strips markdown symbols, asterisks, bullet points, hashtags, emojis, and extra spacing.
 */
const cleanTextForTts = (text) => {
  if (!text) return '';

  return text
    // Strip markdown formatting
    .replace(/[•*_#\-`]/g, '')
    // Replace markdown links [text](url) with just text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove emojis
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{27BF}]|[\u{1F1E6}-\u{1F1FF}]/gu, '')
    // Clean up multiple spaces and newlines
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Handles Text-to-Speech synthesis requests.
 * POST /api/tts
 */
export const synthesizeText = async (req, res, next) => {
  const { text, voiceId } = req.body;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'INVALID_INPUT',
      message: 'Parameter teks wajib diisi dan harus berupa string.',
    });
  }

  // Check if ElevenLabs key is configured
  if (!process.env.ELEVENLABS_API_KEY) {
    return res.status(503).json({
      success: false,
      error: 'TTS_NOT_CONFIGURED',
      message: 'ElevenLabs TTS belum dikonfigurasi di server. Menggunakan pemutar lokal browser.',
    });
  }

  const cleanedText = cleanTextForTts(text);

  // Skip call to ElevenLabs if cleaned text is completely empty
  if (!cleanedText) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_INPUT',
      message: 'Teks kosong setelah dibersihkan dari simbol.',
    });
  }

  try {
    const audioBuffer = await synthesizeSpeech(cleanedText, { voiceId });

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=86400', // Cache up to 24 hours
    });

    return res.status(200).send(audioBuffer);
  } catch (error) {
    console.error('Error in POST /api/tts:', error);
    // If ElevenLabs returned quota limit or invalid key
    if (error.message.includes('quota') || error.message.includes('limit') || error.message.includes('key')) {
      return res.status(503).json({
        success: false,
        error: 'TTS_SERVICE_UNAVAILABLE',
        message: 'Kunci API ElevenLabs tidak valid atau batas kuota terlampaui. Menggunakan suara lokal browser.',
        detail: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      error: 'TTS_SYNTHESIS_FAILED',
      message: 'Gagal mengubah teks menjadi suara.',
      detail: error.message,
    });
  }
};

/**
 * Serves a simple demo voice for testing.
 * GET /api/tts/demo
 */
export const synthesizeTextDemo = async (req, res, next) => {
  // Check if ElevenLabs key is configured
  if (!process.env.ELEVENLABS_API_KEY) {
    return res.status(503).json({
      success: false,
      error: 'TTS_NOT_CONFIGURED',
      message: 'ElevenLabs TTS belum dikonfigurasi di server. Menggunakan suara lokal browser.',
    });
  }

  const demoText = 'Halo! Saya Lexi, asisten kecerdasan buatan Anda. Saya akan membantumu membaca dengan nyaman.';

  try {
    const audioBuffer = await synthesizeSpeech(demoText);

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=3600', // Cache demo for 1 hour
    });

    return res.status(200).send(audioBuffer);
  } catch (error) {
    console.error('Error in GET /api/tts/demo:', error);
    return res.status(500).json({
      success: false,
      error: 'TTS_SYNTHESIS_FAILED',
      message: 'Gagal memutar demo suara.',
      detail: error.message,
    });
  }
};
