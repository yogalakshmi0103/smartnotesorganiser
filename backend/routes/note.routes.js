const express = require('express');
const router = express.Router();
const noteController = require('../controllers/note.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/', verifyToken, noteController.getNotes);
router.post('/', verifyToken, upload.single('file'), noteController.addNote);
router.put('/:id/bookmark', verifyToken, noteController.toggleBookmark);

module.exports = router;
