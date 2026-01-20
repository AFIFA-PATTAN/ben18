const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const User = require('../models/User');

// @desc    Create feedback
// @route   POST /api/feedback
// @access  Private
exports.createFeedback = async (req, res, next) => {
  try {
    const { toUser, session, rating, comment, tags } = req.body;

    // Check if user already gave feedback to this user (most recent one)
    const existingFeedback = await Feedback.findOne({
      fromUser: req.user._id,
      toUser
    }).sort({ createdAt: -1 });

    let feedback;

    if (existingFeedback) {
      // Update existing feedback with new data
      existingFeedback.rating = rating;
      existingFeedback.comment = comment;
      existingFeedback.tags = tags;
      existingFeedback.session = session;
      existingFeedback.createdAt = new Date(); // Update to current time
      
      await existingFeedback.save();
      feedback = existingFeedback;
    } else {
      // Create new feedback
      feedback = await Feedback.create({
        fromUser: req.user._id,
        toUser,
        session,
        rating,
        comment,
        tags
      });
    }

    // Update user's average rating (only considers most recent from each user)
    await updateUserRating(toUser);

    const populatedFeedback = await Feedback.findById(feedback._id)
      .populate('fromUser', 'name avatar')
      .populate('toUser', 'name avatar');

    res.status(200).json({
      success: true,
      message: existingFeedback ? 'Feedback updated successfully' : 'Feedback created successfully',
      data: populatedFeedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feedback for a user
// @route   GET /api/feedback/user/:userId
// @access  Private
exports.getUserFeedback = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const feedback = await Feedback.find({ toUser: req.params.userId })
      .populate('fromUser', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Feedback.countDocuments({ toUser: req.params.userId });

    // Calculate average rating
    let avgRating = 0;
    let totalFeedback = 0;

    if (total > 0) {
      const stats = await Feedback.aggregate([
        { $match: { toUser: new mongoose.Types.ObjectId(req.params.userId) } },
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
            totalFeedback: { $sum: 1 }
          }
        }
      ]);

      if (stats.length > 0) {
        avgRating = stats[0].avgRating.toFixed(1);
        totalFeedback = stats[0].totalFeedback;
      }
    }

    res.status(200).json({
      success: true,
      count: feedback.length,
      total,
      avgRating,
      totalFeedback,
      data: feedback
    });
  } catch (error) {
    console.error('Error in getUserFeedback:', error);
    next(error);
  }
};

// @desc    Get feedback given by a user
// @route   GET /api/feedback/given
// @access  Private
exports.getGivenFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ fromUser: req.user._id })
      .populate('toUser', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      data: feedback
    });
  } catch (error) {
    console.error('Error in getGivenFeedback:', error);
    next(error);
  }
};

// @desc    Update feedback
// @route   PUT /api/feedback/:id
// @access  Private
exports.updateFeedback = async (req, res, next) => {
  try {
    let feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    // Check if user owns the feedback
    if (feedback.fromUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this feedback'
      });
    }

    const { rating, comment, tags } = req.body;

    feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { rating, comment, tags },
      { new: true, runValidators: true }
    ).populate('fromUser', 'name avatar')
     .populate('toUser', 'name avatar');

    // Update user's average rating
    await updateUserRating(feedback.toUser._id);

    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete feedback
// @route   DELETE /api/feedback/:id
// @access  Private
exports.deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      });
    }

    // Check if user owns the feedback
    if (feedback.fromUser.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this feedback'
      });
    }

    const toUserId = feedback.toUser;
    await feedback.deleteOne();

    // Update user's average rating
    await updateUserRating(toUserId);

    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to update user's average rating
// Only considers the most recent feedback from each unique user
async function updateUserRating(userId) {
  const stats = await Feedback.aggregate([
    { $match: { toUser: new mongoose.Types.ObjectId(userId) } },
    // Sort by createdAt descending to get most recent first
    { $sort: { createdAt: -1 } },
    // Group by fromUser to get only the most recent feedback from each user
    {
      $group: {
        _id: '$fromUser',
        mostRecentRating: { $first: '$rating' },
        mostRecentFeedback: { $first: '$$ROOT' }
      }
    },
    // Calculate average from only the most recent feedbacks
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$mostRecentRating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(userId, {
      rating: stats[0].avgRating,
      reviewCount: stats[0].totalReviews
    });
  } else {
    await User.findByIdAndUpdate(userId, {
      rating: 0,
      reviewCount: 0
    });
  }
}
