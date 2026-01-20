const express = require('express');
const {
  getUserSessions,
  getAllSessions,
  createSession,
  joinSession,
  leaveSession,
  updateSession,
  deleteSession,
  getJitsiToken
} = require('../controllers/sessionsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET all sessions
router.get('/', protect, getAllSessions);

// GET user's sessions
router.get('/user/:userId', protect, getUserSessions);

// POST create new session
router.post('/', protect, createSession);

// POST get Jitsi JWT token for a session
router.post('/:sessionId/jitsi-token', protect, getJitsiToken);

// PUT join a session
router.put('/:sessionId/join', protect, joinSession);

// PUT leave a session
router.put('/:sessionId/leave', protect, leaveSession);

// PUT update a session
router.put('/:sessionId', protect, updateSession);

// DELETE a session
router.delete('/:sessionId', protect, deleteSession);

module.exports = router;
