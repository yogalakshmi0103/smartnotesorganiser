const express = require('express');
const router = express.Router();
const aiController = require('../controllers/ai.controller');

router.post('/summary', aiController.generateSummary);
router.post('/quiz', aiController.generateQuiz);
router.post('/chat', aiController.aiChatBot);

module.exports = router;
