const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      // Required if recipient is not provided (for backward compatibility)
      return !this.recipient;
    }
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      // Required if user is not provided
      return !this.user;
    }
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: [
      'connection-request', 
      'message', 
      'feedback',
      'booking_request',
      'booking_confirmed',
      'booking_rejected',
      'booking_cancelled',
      'booking_completed',
      'booking_reminder_24h',
      'booking_reminder_1h',
      'booking_reminder_15m'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  link: {
    type: String  // URL to redirect when notification is clicked
  },
  read: {
    type: Boolean,
    default: false
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session'
  },
  reminderType: {
    type: String,
    enum: ['24h', '1h', '15min'],
    required: function() { return this.type === 'session-reminder'; }
  },
  scheduledFor: {
    type: Date  // When the reminder should be sent
  },
  sent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
notificationSchema.index({ user: 1, read: 1 });
notificationSchema.index({ scheduledFor: 1, sent: 1 });
notificationSchema.index({ session: 1, user: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
