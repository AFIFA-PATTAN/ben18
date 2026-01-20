const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastMessageAt: {
    type: Date
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: {}
  }
}, {
  timestamps: true
});

// Create index for faster queries
chatSessionSchema.index({ participants: 1 });
chatSessionSchema.index({ lastMessageAt: -1 });

// Generate unique chat session ID from participants
chatSessionSchema.statics.generateSessionId = function(userId1, userId2) {
  const users = [userId1.toString(), userId2.toString()].sort();
  return users.join('_');
};

// Find or create chat session between two users
chatSessionSchema.statics.findOrCreate = async function(userId1, userId2) {
  const sessionId = this.generateSessionId(userId1, userId2);
  
  let session = await this.findOne({
    participants: { $all: [userId1, userId2] }
  });
  
  if (!session) {
    session = await this.create({
      participants: [userId1, userId2]
    });
  }
  
  return session;
};

// Update last message info
chatSessionSchema.methods.updateLastMessage = async function(messageId) {
  this.lastMessage = messageId;
  this.lastMessageAt = new Date();
  await this.save();
};

// Increment unread count for a user
chatSessionSchema.methods.incrementUnread = async function(userId) {
  if (!this.unreadCount) {
    this.unreadCount = new Map();
  }
  const currentCount = this.unreadCount.get(userId.toString()) || 0;
  this.unreadCount.set(userId.toString(), currentCount + 1);
  await this.save();
};

// Reset unread count for a user
chatSessionSchema.methods.resetUnread = async function(userId) {
  if (!this.unreadCount) {
    this.unreadCount = new Map();
  }
  this.unreadCount.set(userId.toString(), 0);
  await this.save();
};

module.exports = mongoose.model('ChatSession', chatSessionSchema);
