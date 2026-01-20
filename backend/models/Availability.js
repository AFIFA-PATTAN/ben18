const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  timezone: {
    type: String,
    default: 'UTC'
  },
  // Simple weekly schedule: array of available time blocks
  weeklySlots: [{
    day: {
      type: Number, // 0=Sun, 1=Mon, ..., 6=Sat
      required: true
    },
    startTime: String, // "09:00"
    endTime: String    // "17:00"
  }],
  bufferMinutes: {
    type: Number,
    default: 15
  },
  maxSessionsPerDay: {
    type: Number,
    default: 5
  },
  requireApproval: {
    type: Boolean,
    default: false
  },
  instantBooking: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Availability', availabilitySchema);
