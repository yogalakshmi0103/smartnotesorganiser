/* ==========================================================================
   Smart Notes Organizer - Auth Controller (Register, Login, JWT, Profile)
   ========================================================================== */

const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { name, email, password, semester, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, semester, department) VALUES (?, ?, ?, ?, ?)',
      [name, email, password_hash, semester || 5, department || 'CSE']
    );

    const token = jwt.sign(
      { id: result.insertId, email, name },
      process.env.JWT_SECRET || 'super_secret_jwt_key_smart_notes_2026',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully!',
      token,
      user: { id: result.insertId, name, email, semester: semester || 5, department: department || 'CSE' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, semester } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Update semester if provided
    let currentSemester = user.semester;
    if (semester && parseInt(semester) >= 1 && parseInt(semester) <= 8) {
      currentSemester = parseInt(semester);
      await pool.query('UPDATE users SET semester = ? WHERE id = ?', [currentSemester, user.id]);
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET || 'super_secret_jwt_key_smart_notes_2026',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: { id: user.id, name: user.name, email: user.email, semester: currentSemester, department: user.department }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, role, semester, department FROM users WHERE id = ?', [req.user.id]);
    res.json(users[0] || req.user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
