const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [1000, 'Message cannot be more than 1000 characters']
  },
  chatSession: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Generate chat session ID (combination of two user IDs in sorted order)
messageSchema.pre('save', function(next) {
  if (!this.chatSession) {
    const users = [this.sender.toString(), this.receiver.toString()].sort();
    this.chatSession = users.join('_');
  }
  next();
});

module.exports = mongoose.model('Message', messageSchema);
