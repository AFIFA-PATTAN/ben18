const express = require('express');
const {
  submitContactForm,
  getAllContactMessages,
  updateContactStatus
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public route - anyone can submit contact form
router.post('/', submitContactForm);

// Protected routes - require authentication
router.get('/', protect, getAllContactMessages);
router.put('/:id', protect, updateContactStatus);

module.exports = router;
