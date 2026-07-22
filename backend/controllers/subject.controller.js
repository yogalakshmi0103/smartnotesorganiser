/* ==========================================================================
   Smart Notes Organizer - Subject & Semester Controller
   ========================================================================== */

const pool = require('../config/db');

exports.getSubjects = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const [rows] = await pool.query('SELECT * FROM subjects WHERE user_id = ? ORDER BY id ASC', [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addSubject = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const { subject_name, subject_code, semester, color_code } = req.body;

    const [result] = await pool.query(
      'INSERT INTO subjects (user_id, subject_name, subject_code, semester, color_code) VALUES (?, ?, ?, ?, ?)',
      [userId, subject_name, subject_code, semester || 5, color_code || '#6366f1']
    );

    res.status(201).json({ id: result.insertId, user_id: userId, subject_name, subject_code, semester, color_code });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
