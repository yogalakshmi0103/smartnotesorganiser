/* ==========================================================================
   Smart Notes Organizer - JWT Authentication Middleware
   ========================================================================== */

const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // For demo/dev fallback allow request or require token
    req.user = { id: 1, name: 'Alex Pandian', email: 'alex.student@engg.edu' };
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_smart_notes_2026');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired JWT Token.' });
  }
};

module.exports = { verifyToken };
