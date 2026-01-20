const Session = require('../models/Session');
const User = require('../models/User');
const Connection = require('../models/Connection');
const { createRemindersForSession } = require('../services/notificationService');

// @desc    Get user's sessions
// @route   GET /api/sessions/user/:userId
// @access  Private
exports.getUserSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({
      $or: [
        { host: req.params.userId },
        { 'participants.user': req.params.userId }
      ]
    })
    .populate('host', 'name avatar role')
    .populate('participants.user', 'name avatar role')
    .sort({ scheduledTime: 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sessions (with filters)
// @route   GET /api/sessions
// @access  Private
exports.getAllSessions = async (req, res, next) => {
  try {
    const { topic, status, page = 1, limit = 10 } = req.query;
    
    // Get all accepted connections for the current user
    const connections = await Connection.find({
      $or: [
        { requester: req.user.id, status: 'accepted' },
        { recipient: req.user.id, status: 'accepted' }
      ]
    });

    // Extract connected user IDs
    const connectedUserIds = connections.map(conn => 
      conn.requester.toString() === req.user.id 
        ? conn.recipient.toString() 
        : conn.requester.toString()
    );

    // Include the current user's own sessions
    connectedUserIds.push(req.user.id);

    let query = {
      host: { $in: connectedUserIds }
    };

    if (topic) {
      query.topic = { $regex: topic, $options: 'i' };
    }

    if (status) {
      query.status = status;
    }

    const sessions = await Session.find(query)
      .populate('host', 'name avatar role')
      .populate('participants.user', 'name avatar role')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ scheduledTime: 1 });

    const total = await Session.countDocuments(query);

    res.status(200).json({
      success: true,
      count: sessions.length,
      total,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a session
// @route   POST /api/sessions/create
// @access  Private
exports.createSession = async (req, res, next) => {
  try {
    // Create session first to get the ID
    const session = await Session.create({
      ...req.body,
      host: req.user.id
    });

    // Generate Jitsi room name using the session ID and topic
    const { generateJitsiRoomNameWithTopic } = require('../utils/jitsiMeet');
    session.meetingLink = generateJitsiRoomNameWithTopic(
      session._id.toString(),
      session.topic
    );
    await session.save();

    await session.populate('host', 'name avatar role');

    // Update host's session count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'activityStats.sessionsHosted': 1 }
    });

    // Create automated reminders for the session
    try {
      await createRemindersForSession(session._id);
    } catch (reminderError) {
      console.error('Failed to create reminders:', reminderError);
      // Don't fail the session creation if reminders fail
    }

    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Join a session
// @route   PUT /api/sessions/:sessionId/join
// @access  Private
exports.joinSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (session.isFull) {
      return res.status(400).json({
        success: false,
        message: 'Session is full'
      });
    }

    // Check if user already joined
    const alreadyJoined = session.participants.some(
      p => p.user.toString() === req.user.id
    );

    if (alreadyJoined) {
      // If already joined, just return the session data (allows re-clicking)
      await session.populate('host', 'name avatar role');
      await session.populate('participants.user', 'name avatar role');
      
      return res.status(200).json({
        success: true,
        message: 'Already a participant',
        data: session
      });
    }

    // Check if user is the host
    if (session.host.toString() === req.user.id) {
      // If host, return session data (allows host to get meeting link)
      await session.populate('host', 'name avatar role');
      await session.populate('participants.user', 'name avatar role');
      
      return res.status(200).json({
        success: true,
        message: 'You are the host',
        data: session
      });
    }

    // Check if user has an accepted connection with the session host
    const hasConnection = await Connection.findOne({
      $or: [
        { requester: req.user.id, recipient: session.host, status: 'accepted' },
        { requester: session.host, recipient: req.user.id, status: 'accepted' }
      ]
    });

    if (!hasConnection) {
      return res.status(403).json({
        success: false,
        message: 'You must be connected with the session host to join this session'
      });
    }

    session.participants.push({
      user: req.user.id,
      joinedAt: new Date()
    });

    await session.save();

    // Update user's session count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'activityStats.sessionsAttended': 1 }
    });

    // Create reminders for the new participant
    try {
      const sessionTime = new Date(session.scheduledTime);
      const reminderTimes = [
        { type: '24h', minutes: 24 * 60 },
        { type: '1h', minutes: 60 },
        { type: '15min', minutes: 15 }
      ];

      const Notification = require('../models/Notification');
      
      for (const reminder of reminderTimes) {
        const scheduledFor = new Date(sessionTime.getTime() - reminder.minutes * 60000);
        
        // Only create reminder if it's in the future
        if (scheduledFor > new Date()) {
          await Notification.create({
            user: req.user.id,
            type: 'session-reminder',
            title: 'Session Reminder',
            message: `Your session "${session.title}" starts in ${reminder.type === '24h' ? '24 hours' : reminder.type === '1h' ? '1 hour' : '15 minutes'}`,
            link: `/sessions/${session._id}`,
            session: session._id,
            reminderType: reminder.type,
            scheduledFor,
            sent: false
          });
        }
      }
    } catch (reminderError) {
      console.error('Failed to create reminders for new participant:', reminderError);
    }

    // Notify host and other participants that someone joined
    try {
      const Notification = require('../models/Notification');
      const joiningUser = await User.findById(req.user.id).select('name');
      
      // Notify host
      await Notification.create({
        user: session.host,
        type: 'session-update',
        title: 'New Participant Joined',
        message: `${joiningUser.name} has joined your session "${session.title}"`,
        link: `/sessions/${session._id}`,
        session: session._id,
        read: false
      });

      // Notify other participants
      for (const participant of session.participants) {
        if (participant.user.toString() !== req.user.id) {
          await Notification.create({
            user: participant.user,
            type: 'session-update',
            title: 'New Participant Joined',
            message: `${joiningUser.name} has joined the session "${session.title}"`,
            link: `/sessions/${session._id}`,
            session: session._id,
            read: false
          });
        }
      }
    } catch (notificationError) {
      console.error('Failed to send join notifications:', notificationError);
    }

    await session.populate('host', 'name avatar role');
    await session.populate('participants.user', 'name avatar role');

    res.status(200).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave a session
// @route   PUT /api/sessions/:sessionId/leave
// @access  Private
exports.leaveSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is a participant
    const participantIndex = session.participants.findIndex(
      p => p.user.toString() === req.user.id
    );

    if (participantIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'You are not a participant of this session'
      });
    }

    // Remove the participant
    session.participants.splice(participantIndex, 1);
    await session.save();

    // Update user's session count
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'activityStats.sessionsAttended': -1 }
    });

    // Notify host and remaining participants that someone left
    try {
      const Notification = require('../models/Notification');
      const leavingUser = await User.findById(req.user.id).select('name');
      
      // Notify host
      await Notification.create({
        user: session.host,
        type: 'session-update',
        title: 'Participant Left Session',
        message: `${leavingUser.name} has left your session "${session.title}"`,
        link: `/sessions/${session._id}`,
        session: session._id,
        read: false
      });

      // Notify remaining participants
      for (const participant of session.participants) {
        await Notification.create({
          user: participant.user,
          type: 'session-update',
          title: 'Participant Left Session',
          message: `${leavingUser.name} has left the session "${session.title}"`,
          link: `/sessions/${session._id}`,
          session: session._id,
          read: false
        });
      }
    } catch (notificationError) {
      console.error('Failed to send leave notifications:', notificationError);
    }

    await session.populate('host', 'name avatar role');
    await session.populate('participants.user', 'name avatar role');

    res.status(200).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update session
// @route   PUT /api/sessions/:sessionId
// @access  Private
exports.updateSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndUpdate(
      req.params.sessionId,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('host', 'name avatar role')
     .populate('participants.user', 'name avatar role');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Notify all participants about the session update
    try {
      const Notification = require('../models/Notification');
      const allUserIds = [session.host._id, ...session.participants.map(p => p.user._id)];
      
      for (const userId of allUserIds) {
        await Notification.create({
          user: userId,
          type: 'session-update',
          title: 'Session Updated',
          message: `The session "${session.title}" has been updated`,
          link: `/sessions/${session._id}`,
          session: session._id,
          read: false
        });
      }
    } catch (notificationError) {
      console.error('Failed to send update notifications:', notificationError);
    }

    res.status(200).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete session
// @route   DELETE /api/sessions/:sessionId
// @access  Private
exports.deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId)
      .populate('host', 'name')
      .populate('participants.user', 'name');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Notify all participants about session cancellation before deletion
    try {
      const Notification = require('../models/Notification');
      const allUserIds = [session.host._id, ...session.participants.map(p => p.user._id)];
      
      for (const userId of allUserIds) {
        await Notification.create({
          user: userId,
          type: 'session-cancelled',
          title: 'Session Cancelled',
          message: `The session "${session.title}" has been cancelled`,
          link: '/sessions',
          read: false
        });
      }
    } catch (notificationError) {
      console.error('Failed to send cancellation notifications:', notificationError);
    }

    await session.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Jitsi JWT token for a session
// @route   POST /api/sessions/:sessionId/jitsi-token
// @access  Private
exports.getJitsiToken = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId)
      .populate('host', 'name email avatar');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Check if user is host or participant
    const isHost = session.host._id.toString() === req.user.id;
    const isParticipant = session.participants.some(
      p => p.user.toString() === req.user.id
    );

    if (!isHost && !isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You must join the session first'
      });
    }

    // Get user details
    const user = await User.findById(req.user.id);

    // Generate Jitsi JWT token
    const { generateJitsiConfig } = require('../utils/jitsiAuth');
    const jitsiConfig = generateJitsiConfig({
      roomName: session.meetingLink,
      userId: user._id.toString(),
      userName: user.name,
      userEmail: user.email,
      userAvatar: user.avatar,
      isModerator: isHost // Only host is moderator
    });

    res.status(200).json({
      success: true,
      data: {
        ...jitsiConfig,
        session: {
          id: session._id,
          title: session.title,
          topic: session.topic,
          host: session.host
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
