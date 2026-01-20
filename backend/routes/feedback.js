const express = require('express');
const {
  createFeedback,
  getUserFeedback,
  getGivenFeedback,
  updateFeedback,
  deleteFeedback
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createFeedback);
router.get('/given', protect, getGivenFeedback);
router.get('/user/:userId', protect, getUserFeedback);
router.put('/:id', protect, updateFeedback);
router.delete('/:id', protect, deleteFeedback);

module.exports = router;
