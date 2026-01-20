const express = require('express');
const {
  getConversations,
  getMessages,
  sendMessage,
  markAsRead,
  getChatSession,
  getAllChatSessions
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Chat sessions
router.get('/sessions', protect, getAllChatSessions);
router.get('/session/:otherUserId', protect, getChatSession);

// Messages
router.get('/conversations/:userId', protect, getConversations);
router.get('/messages/:chatId', protect, getMessages);
router.post('/messages', protect, sendMessage);
router.put('/messages/read', protect, markAsRead);

module.exports = router;
