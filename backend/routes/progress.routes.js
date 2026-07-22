const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const [rows] = await pool.query('SELECT * FROM study_progress WHERE user_id = ? ORDER BY id ASC', [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/toggle', verifyToken, async (req, res) => {
  try {
    await pool.query('UPDATE study_progress SET is_completed = NOT is_completed WHERE id = ?', [req.params.id]);
    const [rows] = await pool.query('SELECT * FROM study_progress WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
