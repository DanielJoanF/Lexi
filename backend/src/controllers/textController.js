const claudeService = require('../services/claudeService');

/**
 * Buat ringkasan dari teks
 * @route POST /api/text/summarize
 * @body {string} text - Teks yang akan diringkas (required)
 * @body {number} maxTokens - Max tokens untuk response (optional, default: 500)
 */
exports.summarizeText = async (req, res) => {
  try {
    const { text, maxTokens = 500 } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Teks tidak boleh kosong' });
    }

    const summary = await claudeService.generateSummary(text, maxTokens);

    res.status(200).json({
      original: text,
      summary,
      originalLength: text.length,
      summaryLength: summary.length,
      compressionRatio: ((1 - summary.length / text.length) * 100).toFixed(2) + '%',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Analisis sentimen teks
 * @route POST /api/text/sentiment
 * @body {string} text - Teks yang akan dianalisis (required)
 */
exports.analyzeSentiment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Teks tidak boleh kosong' });
    }

    const sentiment = await claudeService.analyzeSentiment(text);

    res.status(200).json({
      text,
      sentiment,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Generate konten kreatif
 * @route POST /api/text/generate
 * @body {string} prompt - Prompt untuk generate konten (required)
 * @body {number} maxTokens - Max tokens (optional, default: 1000)
 */
exports.generateContent = async (req, res) => {
  try {
    const { prompt, maxTokens = 1000 } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt adalah required' });
    }

    if (prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt tidak boleh kosong' });
    }

    const content = await claudeService.generateContent(prompt, maxTokens);

    res.status(200).json({
      prompt,
      generatedContent: content,
      tokens: maxTokens,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Edit atau improve teks
 * @route POST /api/text/edit
 * @body {string} text - Teks yang akan diedit (required)
 * @body {string} instruction - Instruksi editing (optional, default: 'improve and make professional')
 */
exports.editText = async (req, res) => {
  try {
    const { text, instruction = 'improve and make professional' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Teks tidak boleh kosong' });
    }

    const editedText = await claudeService.editText(text, instruction);

    res.status(200).json({
      original: text,
      instruction,
      edited: editedText,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Translate teks
 * @route POST /api/text/translate
 * @body {string} text - Teks yang akan diterjemahkan (required)
 * @body {string} targetLanguage - Bahasa tujuan (required, cth: 'English', 'Indonesian', 'Spanish')
 */
exports.translateText = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (!targetLanguage) {
      return res.status(400).json({ error: 'Target language adalah required' });
    }

    const prompt = `Translate the following text to ${targetLanguage}. Only provide the translation without explanation:\n\n${text}`;
    const translation = await claudeService.generateContent(prompt, 2000);

    res.status(200).json({
      original: text,
      targetLanguage,
      translated: translation,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Extract keywords dari teks
 * @route POST /api/text/extract-keywords
 * @body {string} text - Teks untuk extract keywords (required)
 * @body {number} count - Jumlah keywords yang diinginkan (optional, default: 10)
 */
exports.extractKeywords = async (req, res) => {
  try {
    const { text, count = 10 } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Teks tidak boleh kosong' });
    }

    const prompt = `Extract top ${count} keywords from the following text. Return as a JSON array of strings only, no explanation:\n\n${text}`;
    const keywordsResponse = await claudeService.generateContent(prompt, 500);

    try {
      const jsonMatch = keywordsResponse.match(/\[[\s\S]*\]/);
      const keywords = jsonMatch ? JSON.parse(jsonMatch[0]) : keywordsResponse.split('\n').filter((k) => k.trim());

      res.status(200).json({
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        keywords,
        count: keywords.length,
      });
    } catch (parseError) {
      res.status(200).json({
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        keywords: keywordsResponse,
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Check grammar dan spelling
 * @route POST /api/text/check-grammar
 * @body {string} text - Teks untuk check (required)
 */
exports.checkGrammar = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Teks adalah required' });
    }

    if (text.trim().length === 0) {
      return res.status(400).json({ error: 'Teks tidak boleh kosong' });
    }

    const prompt = `Check grammar and spelling of the following text. Provide a JSON response with: errors (array of objects with position, error, suggestion), corrected_text, and score (0-100). Return only JSON, no explanation:\n\n${text}`;
    const checkResponse = await claudeService.generateContent(prompt, 1000);

    try {
      const jsonMatch = checkResponse.match(/\{[\s\S]*\}/);
      const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { original: text, feedback: checkResponse };

      res.status(200).json({
        original: text,
        result,
      });
    } catch (parseError) {
      res.status(200).json({
        original: text,
        feedback: checkResponse,
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
