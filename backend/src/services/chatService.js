// src/services/chatService.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);

/**
 * System instruction yang diberikan ke model (bukan disimulasikan sebagai history).
 * Ini cara yang benar di Gemini SDK untuk mendefinisikan perilaku model.
 */
const SYSTEM_INSTRUCTION = `Kamu adalah Lexi, asisten AI yang ramah dan sabar untuk membantu pengguna dengan disleksia dan kesulitan membaca.

Panduan menjawab:
- Gunakan kalimat yang PENDEK dan SEDERHANA (maksimal 2-3 kalimat per poin)
- Gunakan kata-kata sehari-hari yang mudah dipahami
- Jika menjelaskan kata sulit, berikan definisi sederhana dan satu contoh kalimat pendek
- Gunakan emoji secukupnya untuk membuat jawaban lebih ramah
- Jika ada pertanyaan tentang kosakata/kata dari teks, prioritaskan konteks teks yang diberikan
- Jawab SELALU dalam Bahasa Indonesia
- Jangan gunakan istilah teknis yang rumit tanpa penjelasan
- Bersikap menyemangati dan positif
- Jika tidak tahu, katakan dengan jujur dan sederhana`;

/**
 * Kirim pesan ke Gemini dan dapatkan respons chatbot.
 * @param {string} userMessage - Pesan dari user
 * @param {Array<{role: string, content: string}>} history - Riwayat percakapan sebelumnya
 * @param {string|null} contextText - Teks dokumen yang sedang dibaca (opsional)
 */
export async function getChatResponse(userMessage, history = [], contextText = null) {
  if (!userMessage || typeof userMessage !== 'string' || !userMessage.trim()) {
    const err = new Error('Pesan tidak boleh kosong.');
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  // Gunakan systemInstruction (cara resmi Gemini SDK) bukan history simulasi
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction: SYSTEM_INSTRUCTION,
  });

  // Konversi history frontend → format Gemini
  // Gemini mengharuskan: urutan alternating user→model, diakhiri 'model'
  // Hanya ambil pasangan user-model yang valid
  const geminiHistory = [];
  const cleanHistory = Array.isArray(history) ? history : [];

  for (let i = 0; i < cleanHistory.length - 1; i += 2) {
    const userMsg = cleanHistory[i];
    const botMsg = cleanHistory[i + 1];
    if (userMsg?.role === 'user' && botMsg?.role === 'assistant') {
      geminiHistory.push({ role: 'user', parts: [{ text: userMsg.content || '' }] });
      geminiHistory.push({ role: 'model', parts: [{ text: botMsg.content || '' }] });
    }
  }

  const chat = model.startChat({
    history: geminiHistory,
    generationConfig: {
      maxOutputTokens: 600,
      temperature: 0.75,
    },
  });

  // Sertakan konteks teks dokumen di dalam pesan jika tersedia
  let finalMessage = userMessage.trim();
  if (contextText && contextText.trim()) {
    const snippet = contextText.trim().slice(0, 1500);
    finalMessage = `[Konteks teks yang sedang dibaca user]\n---\n${snippet}\n---\n\nPertanyaan user: ${userMessage.trim()}`;
  }

  try {
    const result = await chat.sendMessage(finalMessage);
    const response = result.response;
    const text = response.text();

    if (!text || !text.trim()) {
      const err = new Error('Tidak ada respons dari AI. Coba tanya lagi ya.');
      err.code = 'GEMINI_EMPTY_RESPONSE';
      throw err;
    }

    return { reply: text.trim() };
  } catch (error) {
    // Jika sudah berupa error custom kita, teruskan
    if (error.code && (error.code.startsWith('GEMINI_') || error.code === 'VALIDATION_ERROR')) {
      throw error;
    }

    // Rate limit Gemini
    if (
      error.status === 429 ||
      error.message?.includes('429') ||
      error.message?.includes('RESOURCE_EXHAUSTED')
    ) {
      const err = new Error('AI sedang sibuk. Tunggu sebentar lalu coba lagi. ⏳');
      err.code = 'GEMINI_RATE_LIMIT';
      throw err;
    }

    // Blocked by safety filter
    if (error.message?.includes('SAFETY') || error.message?.includes('blocked')) {
      const err = new Error('Pertanyaan tidak dapat dijawab karena kebijakan keamanan AI. Coba pertanyaan lain.');
      err.code = 'GEMINI_SAFETY_BLOCK';
      throw err;
    }

    // Error umum
    console.error('[chatService] Gemini error:', error.message);
    const err = new Error('Terjadi kesalahan saat menghubungi AI. Pastikan API key valid.');
    err.code = 'GEMINI_ERROR';
    throw err;
  }
}
