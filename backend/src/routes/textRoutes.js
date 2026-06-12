const express = require('express');
const textController = require('../controllers/textController');

const router = express.Router();

// Text processing endpoints
router.post('/summarize', textController.summarizeText);
router.post('/sentiment', textController.analyzeSentiment);
router.post('/generate', textController.generateContent);
router.post('/edit', textController.editText);
router.post('/translate', textController.translateText);
router.post('/extract-keywords', textController.extractKeywords);
router.post('/check-grammar', textController.checkGrammar);

module.exports = router;
