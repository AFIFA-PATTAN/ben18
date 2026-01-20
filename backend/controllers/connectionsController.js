const Connection = require('../models/Connection');
const User = require('../models/User');

// @desc    Send connection request
// @route   POST /api/connections
// @access  Private
exports.sendConnectionRequest = async (req, res, next) => {
  try {
    const { receiverId, message } = req.body;
    const requester = req.user.id;
    const recipient = receiverId;

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { requester, recipient },
        { requester: recipient, recipient: requester }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already exists'
      });
    }

    const connection = await Connection.create({
      requester,
      recipient,
      message
    });

    await connection.populate('requester', 'name avatar role skills');
    await connection.populate('recipient', 'name avatar role skills');

    res.status(201).json({
      success: true,
      data: connection
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept or reject connection request
// @route   PUT /api/connections/:id
// @access  Private
exports.acceptConnection = async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' or 'reject'
    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    // Verify the user is the recipient
    if (connection.recipient.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this connection'
      });
    }

    if (action === 'accept') {
      connection.status = 'accepted';
      
      // Add to users' connections arrays
      await User.findByIdAndUpdate(connection.requester, {
        $addToSet: { connections: connection.recipient }
      });

      await User.findByIdAndUpdate(connection.recipient, {
        $addToSet: { connections: connection.requester }
      });
    } else if (action === 'reject') {
      connection.status = 'rejected';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "accept" or "reject"'
      });
    }

    await connection.save();
    await connection.populate('requester', 'name avatar role skills');
    await connection.populate('recipient', 'name avatar role skills');

    res.status(200).json({
      success: true,
      data: connection
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's connections
// @route   GET /api/connections
// @access  Private
exports.getUserConnections = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const connections = await Connection.find({
      $or: [
        { requester: userId },
        { recipient: userId }
      ],
      status: { $in: ['pending', 'accepted'] }
    })
    .populate('requester', 'name avatar role skills bio')
    .populate('recipient', 'name avatar role skills bio')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: connections.length,
      data: connections
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove connection
// @route   DELETE /api/connections/:id
// @access  Private
exports.removeConnection = async (req, res, next) => {
  try {
    const connection = await Connection.findById(req.params.id);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection not found'
      });
    }

    // Remove from users' connections arrays
    await User.findByIdAndUpdate(connection.requester, {
      $pull: { connections: connection.recipient }
    });

    await User.findByIdAndUpdate(connection.recipient, {
      $pull: { connections: connection.requester }
    });

    await connection.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Connection removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
