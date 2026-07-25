const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.post('/summary', aiController.generateSummary);
router.post('/quiz', aiController.generateQuiz);
router.post('/flashcards', aiController.generateFlashcards);

// Chat Sessions
router.get('/chat/sessions', verifyToken, aiController.getChatSessions);
router.post('/chat/sessions', verifyToken, aiController.createChatSession);
router.get('/chat/:sessionId', verifyToken, aiController.getChatHistory);
router.post('/chat/:sessionId', verifyToken, aiController.aiChatBot);
router.delete('/chat/:sessionId', verifyToken, aiController.clearChatHistory);

module.exports = router;
