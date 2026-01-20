const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  toUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session'
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 500
  },
  tags: [{
    type: String,
    enum: ['helpful', 'knowledgeable', 'patient', 'responsive', 'professional', 'friendly']
  }]
}, {
  timestamps: true
});

// Index for faster queries
feedbackSchema.index({ toUser: 1, createdAt: -1 });
feedbackSchema.index({ fromUser: 1, toUser: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
