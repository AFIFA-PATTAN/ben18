const User = require('../models/User');
const Connection = require('../models/Connection');

// @desc    Get all users
// @route   GET /api/users
// @access  Private
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('name email avatar role skills skillsToLearn bio activityStats online lastActive interests rating reviewCount')
      .sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
exports.searchUsers = async (req, res, next) => {
  try {
    const { q, tags, role, page = 1, limit = 10 } = req.query;

    let query = {};

    // Text search
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } }
      ];
    }

    // Skills filter
    if (tags) {
      const skillsArray = tags.split(',');
      query.skills = { $in: skillsArray.map(skill => new RegExp(skill, 'i')) };
    }

    // Role filter
    if (role) {
      query.role = role;
    }

    const users = await User.find(query)
      .select('name email avatar role skills skillsToLearn bio activityStats online lastActive rating reviewCount')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'activityStats.sessionsHosted': -1, 'activityStats.sessionsAttended': -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email avatar role skills skillsToLearn bio activityStats online lastActive connections rating reviewCount interests');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's peers/connections
// @route   GET /api/users/peers/:userId
// @access  Private
exports.getUserPeers = async (req, res, next) => {
  try {
    const connections = await Connection.find({
      $or: [
        { requester: req.params.userId, status: 'accepted' },
        { recipient: req.params.userId, status: 'accepted' }
      ]
    })
    .populate('requester', 'name avatar role skills skillsToLearn bio rating reviewCount interests')
    .populate('recipient', 'name avatar role skills skillsToLearn bio rating reviewCount interests');

    const peers = connections.map(conn => 
      conn.requester._id.toString() === req.params.userId ? conn.recipient : conn.requester
    );

    res.status(200).json({
      success: true,
      count: peers.length,
      data: peers
    });
  } catch (error) {
    next(error);
  }
};
