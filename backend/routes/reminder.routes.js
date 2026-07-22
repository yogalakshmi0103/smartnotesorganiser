const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminder.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, reminderController.getReminders);
router.post('/', verifyToken, reminderController.addReminder);

module.exports = router;
