/* ==========================================================================
   Smart Notes Organizer - Express API Server Entry Point
   ========================================================================== */

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
let PORT = parseInt(process.env.PORT) || 5000;

// Enable CORS & JSON parsing
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Notes Organizer Backend API is running!' });
});

// API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/subjects', require('./routes/subject.routes'));
app.use('/api/notes', require('./routes/note.routes'));
app.use('/api/reminders', require('./routes/reminder.routes'));
app.use('/api/progress', require('./routes/progress.routes'));
app.use('/api/pyq', require('./routes/pyq.routes'));
app.use('/api/ai', require('./routes/ai.routes'));

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.path} not found.` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.message);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

function startServer(portToUse) {
  const server = app.listen(portToUse, () => {
    console.log(`🚀 Smart Notes API running → http://localhost:${portToUse}`);
    console.log(`   Routes: /api/auth | /api/subjects | /api/notes | /api/reminders | /api/progress | /api/pyq | /api/ai`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️  Port ${portToUse} in use. Trying port ${portToUse + 1}...`);
      startServer(portToUse + 1);
    } else {
      console.error(err);
    }
  });
}

startServer(PORT);
