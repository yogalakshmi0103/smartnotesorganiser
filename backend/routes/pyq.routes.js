const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const [rows] = await pool.query(
      'SELECT qp.*, s.subject_name, s.semester FROM question_papers qp JOIN subjects s ON qp.subject_id = s.id WHERE s.user_id = ? ORDER BY qp.year DESC',
      [userId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', verifyToken, upload.single('file'), async (req, res) => {
  try {
    const { subject_id, year, exam_type, title } = req.body;
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : '#';
    const [result] = await pool.query(
      'INSERT INTO question_papers (subject_id, year, exam_type, title, download_url) VALUES (?, ?, ?, ?, ?)',
      [subject_id, year, exam_type, title, fileUrl]
    );
    res.status(201).json({ id: result.insertId, title, year, download_url: fileUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
