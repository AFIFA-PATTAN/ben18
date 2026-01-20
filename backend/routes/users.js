const express = require('express');
const {
  getAllUsers,
  searchUsers,
  getUser,
  getUserPeers
} = require('../controllers/usersController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// More specific routes first to avoid conflicts
router.get('/search', protect, searchUsers);
router.get('/peers/:userId', protect, getUserPeers);
router.get('/', protect, getAllUsers);
router.get('/:id', protect, getUser);

module.exports = router;
