const User = require('../models/User');
const Session = require('../models/Session');
const Feedback = require('../models/Feedback');
const Connection = require('../models/Connection');

// @desc    Get platform statistics
// @route   GET /api/stats
// @access  Public
exports.getPlatformStats = async (req, res) => {
  try {
    // Get total users (count all users)
    const totalUsers = await User.countDocuments();

    // Get total sessions
    const totalSessions = await Session.countDocuments();

    // Get unique topics from sessions (filter out null/empty topics)
    const uniqueTopics = await Session.distinct('topic');
    const topicsCount = uniqueTopics.filter(topic => topic && topic.trim() !== '').length;

    // Calculate average rating from feedback
    const feedbackStats = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalFeedback: { $sum: 1 }
        }
      }
    ]);

    const avgRating = feedbackStats.length > 0 ? feedbackStats[0].avgRating : 0;
    const satisfactionRate = avgRating > 0 ? Math.round((avgRating / 5) * 100) : 0;

    // Get total connections
    const totalConnections = await Connection.countDocuments({ status: 'accepted' });

    res.status(200).json({
      success: true,
      data: {
        activeUsers: totalUsers || 0,
        totalSessions: totalSessions || 0,
        topicsCovered: topicsCount || 0,
        satisfactionRate: satisfactionRate || 0,
        totalConnections: totalConnections || 0,
        averageRating: avgRating ? avgRating.toFixed(1) : '0.0'
      }
    });
  } catch (error) {
    console.error('Error fetching platform stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch platform statistics',
      error: error.message
    });
  }
};

// @desc    Get user-specific statistics
// @route   GET /api/stats/user/:userId
// @access  Private
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Get sessions hosted by user
    const sessionsHosted = await Session.countDocuments({ host: userId });

    // Get sessions joined by user
    const sessionsJoined = await Session.countDocuments({
      'participants.user': userId
    });

    // Get user's connections
    const connections = await Connection.countDocuments({
      $or: [
        { requester: userId, status: 'accepted' },
        { recipient: userId, status: 'accepted' }
      ]
    });

    // Get user's average rating
    const userFeedback = await Feedback.aggregate([
      { $match: { toUser: userId } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalFeedback: { $sum: 1 }
        }
      }
    ]);

    const avgRating = userFeedback.length > 0 ? userFeedback[0].avgRating : 0;
    const totalFeedback = userFeedback.length > 0 ? userFeedback[0].totalFeedback : 0;

    res.status(200).json({
      success: true,
      data: {
        sessionsHosted,
        sessionsJoined,
        totalSessions: sessionsHosted + sessionsJoined,
        connections,
        averageRating: avgRating ? avgRating.toFixed(1) : '0.0',
        totalFeedback
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: error.message
    });
  }
};
