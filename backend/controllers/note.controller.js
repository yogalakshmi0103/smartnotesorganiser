/* ==========================================================================
   Smart Notes Organizer - Notes & Multi-Format Files Controller
   ========================================================================== */

const pool = require('../config/db');

exports.getNotes = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const [rows] = await pool.query('SELECT * FROM notes WHERE user_id = ? ORDER BY id DESC', [userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addNote = async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 1;
    const { subject_id, category_name, title, description, file_type, file_url, file_size } = req.body;

    const uploadedUrl = req.file ? `/uploads/${req.file.filename}` : (file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf');
    const computedSize = req.file ? `${(req.file.size / (1024 * 1024)).toFixed(1)} MB` : (file_size || 'Link');

    const [result] = await pool.query(
      'INSERT INTO notes (user_id, subject_id, category_name, title, description, file_type, file_url, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, subject_id || 1, category_name || 'Unit 1', title, description, file_type || 'pdf', uploadedUrl, computedSize]
    );

    res.status(201).json({ id: result.insertId, title, file_url: uploadedUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleBookmark = async (req, res) => {
  try {
    const noteId = req.params.id;
    await pool.query('UPDATE notes SET is_bookmarked = NOT is_bookmarked WHERE id = ?', [noteId]);
    res.json({ message: 'Bookmark status toggled.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const noteId = req.params.id;
    const { title, description } = req.body;
    await pool.query('UPDATE notes SET title = ?, description = ? WHERE id = ?', [title, description, noteId]);
    res.json({ message: 'Note updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const noteId = req.params.id;
    await pool.query('DELETE FROM notes WHERE id = ?', [noteId]);
    res.json({ message: 'Note deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.markNoteComplete = async (req, res) => {
  try {
    const noteId = req.params.id;
    const userId = req.user ? req.user.id : 1;
    
    // Toggle completion status in notes table
    await pool.query('UPDATE notes SET is_completed = NOT is_completed WHERE id = ?', [noteId]);
    
    // Check if it's now completed to sync with syllabus
    const [notes] = await pool.query('SELECT is_completed, subject_id, category_name FROM notes WHERE id = ?', [noteId]);
    if (notes.length > 0 && notes[0].is_completed) {
      const { subject_id, category_name } = notes[0];
      // Mark the corresponding unit as completed in study_progress
      await pool.query(
        'UPDATE study_progress SET is_completed = 1 WHERE user_id = ? AND subject_id = ? AND unit_name = ?',
        [userId, subject_id, category_name]
      );
    }
    
    res.json({ message: 'Note completion toggled and synced with tracker.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
