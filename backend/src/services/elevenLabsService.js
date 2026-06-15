// src/services/elevenLabsService.js
import dotenv from 'dotenv';
dotenv.config();

/**
 * Synthesizes text to speech using ElevenLabs API.
 * @param {string} text - The text to synthesize.
 * @param {Object} options - Custom options.
 * @param {string} [options.voiceId] - ElevenLabs voice ID.
 * @returns {Promise<Buffer>} - Buffer of the synthesized MP3 audio.
 */
export const synthesizeSpeech = async (text, options = {}) => {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not configured in environment variables.');
  }

  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new Error('Text parameter is required for speech synthesis.');
  }

  const voiceId = options.voiceId || process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Rachel
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  // Build request body
  const requestBody = {
    text: text,
    model_id: 'eleven_multilingual_v2', // Model multi-bahasa dengan aksen lokal yang natural
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
        'accept': 'audio/mpeg',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.detail?.message || `HTTP error! status: ${response.status}`;
      console.error('ElevenLabs API error:', errorData.detail || errorData);
      throw new Error(errorMsg);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error('Failed to synthesize speech in elevenLabsService:', error);
    throw error;
  }
};
