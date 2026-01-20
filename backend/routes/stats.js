const express = require('express');
const {
  getPlatformStats,
  getUserStats
} = require('../controllers/statsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public route - no authentication required
router.get('/', getPlatformStats);

// Protected route - requires authentication
router.get('/user/:userId', protect, getUserStats);

module.exports = router;
