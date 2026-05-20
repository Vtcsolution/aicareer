// backend/routes/chatRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getSessions,
  createSession,
  getMessages,
  sendMessage,
  deleteSession,
} = require('../Controllers/chatController');

// All routes require authentication
router.use(protect);

// Chat sessions
router.get('/sessions', getSessions);
router.post('/sessions', createSession);
router.delete('/sessions/:sessionId', deleteSession);

// Messages
router.get('/sessions/:sessionId/messages', getMessages);
router.post('/send', sendMessage);

module.exports = router;