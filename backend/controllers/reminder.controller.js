/* ==========================================================================
   Smart Notes Organizer - Exam Reminders Controller
   ========================================================================== */

const pool = require('../config/db');

exports.getReminders = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const [rows] = await pool.query('SELECT r.*, s.subject_name FROM reminders r JOIN subjects s ON r.subject_id = s.id WHERE r.user_id = ? AND r.exam_date >= CURDATE() ORDER BY r.exam_date ASC', [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addReminder = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const { subject_id, title, exam_date, exam_time, units_to_revise, priority } = req.body;

    const [result] = await pool.query(
      'INSERT INTO reminders (user_id, subject_id, title, exam_date, exam_time, units_to_revise, priority) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, subject_id || 1, title, exam_date, exam_time || '10:00:00', units_to_revise, priority || 'medium']
    );

    res.status(201).json({ id: result.insertId, title, exam_date });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
