const Message = require('../models/Message');
const ChatSession = require('../models/ChatSession');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get user's conversations
// @route   GET /api/chat/conversations/:userId
// @access  Private
exports.getConversations = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);
    
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: userId },
            { receiver: userId }
          ]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: "$chatSession",
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [
                  { $eq: ["$receiver", userId] },
                  { $eq: ["$read", false] }
                ]},
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "lastMessage.sender",
          foreignField: "_id",
          as: "senderInfo"
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "lastMessage.receiver",
          foreignField: "_id",
          as: "receiverInfo"
        }
      },
      {
        $addFields: {
          "lastMessage.sender": { $arrayElemAt: ["$senderInfo", 0] },
          "lastMessage.receiver": { $arrayElemAt: ["$receiverInfo", 0] }
        }
      },
      {
        $project: {
          senderInfo: 0,
          receiverInfo: 0
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages for a chat session
// @route   GET /api/chat/messages/:chatId
// @access  Private
exports.getMessages = async (req, res, next) => {
  try {
    const messages = await Message.find({ chatSession: req.params.chatId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message
// @route   POST /api/chat/messages
// @access  Private
exports.sendMessage = async (req, res, next) => {
  try {
    const { sender, receiver, content } = req.body;

    // Generate chatSession ID
    const users = [sender.toString(), receiver.toString()].sort();
    const chatSessionId = users.join('_');

    const message = await Message.create({
      sender,
      receiver,
      content,
      chatSession: chatSessionId
    });

    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');

    // Update or create chat session
    const chatSession = await ChatSession.findOrCreate(sender, receiver);
    await chatSession.updateLastMessage(message._id);
    await chatSession.incrementUnread(receiver);

    // Update user's message count
    await User.findByIdAndUpdate(sender, {
      $inc: { 'activityStats.messagesSent': 1 }
    });

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark messages as read
// @route   PUT /api/chat/messages/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const { chatId, userId } = req.body;

    await Message.updateMany(
      {
        chatSession: chatId,
        receiver: userId,
        read: false
      },
      {
        $set: {
          read: true,
          readAt: new Date()
        }
      }
    );

    res.status(200).json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get or create chat session with another user
// @route   GET /api/chat/session/:otherUserId
// @access  Private
exports.getChatSession = async (req, res, next) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.otherUserId;

    // Validate user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Find or create chat session
    const chatSession = await ChatSession.findOrCreate(currentUserId, otherUserId);
    
    // Populate participants
    await chatSession.populate('participants', 'name avatar email role');
    await chatSession.populate('lastMessage');

    res.status(200).json({
      success: true,
      data: chatSession
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chat sessions for current user
// @route   GET /api/chat/sessions
// @access  Private
exports.getAllChatSessions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const chatSessions = await ChatSession.find({
      participants: userId
    })
      .populate('participants', 'name avatar email role')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      data: chatSessions
    });
  } catch (error) {
    next(error);
  }
};
