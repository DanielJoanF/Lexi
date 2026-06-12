const axios = require('axios');

class ClaudeService {
  constructor() {
    this.apiKey = process.env.CLAUDE_API_KEY;
    this.apiBaseUrl = process.env.CLAUDE_API_BASE_URL || 'https://api.anthropic.com/v1';
    this.model = process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022';
  }

  /**
   * Generate summary dari teks dengan Claude
   * @param {string} text - Teks yang akan dirangkum
   * @param {number} maxTokens - Jumlah token maksimal untuk response (default: 500)
   * @returns {Promise<string>} - Ringkasan teks
   */
  async generateSummary(text, maxTokens = 500) {
    try {
      if (!this.apiKey) {
        throw new Error('CLAUDE_API_KEY tidak ditemukan di environment variables');
      }

      const response = await axios.post(
        `${this.apiBaseUrl}/messages`,
        {
          model: this.model,
          max_tokens: maxTokens,
          messages: [
            {
              role: 'user',
              content: `Buatkan ringkasan singkat dan informatif dari teks berikut:\n\n${text}`,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      throw new Error(`Claude API Error: ${error.message}`);
    }
  }

  /**
   * Analisis sentimen teks dengan Claude
   * @param {string} text - Teks yang akan dianalisis
   * @returns {Promise<Object>} - Hasil analisis sentimen
   */
  async analyzeSentiment(text) {
    try {
      if (!this.apiKey) {
        throw new Error('CLAUDE_API_KEY tidak ditemukan di environment variables');
      }

      const response = await axios.post(
        `${this.apiBaseUrl}/messages`,
        {
          model: this.model,
          max_tokens: 300,
          messages: [
            {
              role: 'user',
              content: `Analisis sentimen dari teks berikut dan berikan jawaban dalam format JSON dengan keys: sentiment (positive/negative/neutral), confidence (0-1), dan explanation (penjelasan singkat).\n\nTeks: ${text}`,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );

      const responseText = response.data.content[0].text;
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      return jsonMatch ? JSON.parse(jsonMatch[0]) : { error: 'Tidak bisa parse response' };
    } catch (error) {
      throw new Error(`Claude API Error: ${error.message}`);
    }
  }

  /**
   * Generate ide atau konten kreatif dengan Claude
   * @param {string} prompt - Prompt untuk generate konten
   * @param {number} maxTokens - Jumlah token maksimal (default: 1000)
   * @returns {Promise<string>} - Hasil generate konten
   */
  async generateContent(prompt, maxTokens = 1000) {
    try {
      if (!this.apiKey) {
        throw new Error('CLAUDE_API_KEY tidak ditemukan di environment variables');
      }

      const response = await axios.post(
        `${this.apiBaseUrl}/messages`,
        {
          model: this.model,
          max_tokens: maxTokens,
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      throw new Error(`Claude API Error: ${error.message}`);
    }
  }

  /**
   * Edit atau improve teks dengan Claude
   * @param {string} text - Teks yang akan diedit
   * @param {string} instruction - Instruksi editing (cth: "improve grammar", "make it more formal")
   * @returns {Promise<string>} - Teks yang sudah diedit
   */
  async editText(text, instruction = 'improve and make professional') {
    try {
      if (!this.apiKey) {
        throw new Error('CLAUDE_API_KEY tidak ditemukan di environment variables');
      }

      const response = await axios.post(
        `${this.apiBaseUrl}/messages`,
        {
          model: this.model,
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: `${instruction}:\n\n${text}`,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      throw new Error(`Claude API Error: ${error.message}`);
    }
  }
}

module.exports = new ClaudeService();
