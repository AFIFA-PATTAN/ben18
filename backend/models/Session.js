const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a session title'],
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  topic: {
    type: String,
    required: [true, 'Please add a topic']
  },
  scheduledTime: {
    type: Date,
    required: [true, 'Please add a scheduled time']
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Please add session duration'],
    min: [15, 'Session must be at least 15 minutes'],
    max: [120, 'Session cannot be more than 2 hours']
  },
  maxParticipants: {
    type: Number,
    default: 10,
    min: [1, 'Session must have at least 1 participant'],
    max: [50, 'Session cannot have more than 50 participants']
  },
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['scheduled', 'active', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  resources: [{
    name: String,
    url: String,
    type: String
  }],
  meetingLink: {
    type: String
  }
}, {
  timestamps: true
});

// Virtual for checking if session is full
sessionSchema.virtual('isFull').get(function() {
  return this.participants.length >= this.maxParticipants;
});

module.exports = mongoose.model('Session', sessionSchema);
