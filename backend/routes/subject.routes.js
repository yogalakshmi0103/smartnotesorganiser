const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subject.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, subjectController.getSubjects);
router.post('/', verifyToken, subjectController.addSubject);

module.exports = router;
