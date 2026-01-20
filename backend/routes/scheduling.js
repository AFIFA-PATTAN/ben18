const express = require('express');
const router = express.Router();
const {
  getAvailability,
  setAvailability,
  getAvailableSlots,
  createBooking,
  getBookings,
  updateBookingStatus,
  cancelBooking
} = require('../controllers/schedulingController');
const { protect } = require('../middleware/auth');

router.get('/availability/:userId', protect, getAvailability);
router.post('/availability', protect, setAvailability);
router.get('/slots/:mentorId', protect, getAvailableSlots);
router.post('/bookings', protect, createBooking);
router.get('/bookings', protect, getBookings);
router.put('/bookings/:id', protect, updateBookingStatus);
router.delete('/bookings/:id', protect, cancelBooking);

module.exports = router;
