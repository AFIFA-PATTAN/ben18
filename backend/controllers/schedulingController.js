const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Availability = require('../models/Availability');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Get or create availability
exports.getAvailability = async (req, res, next) => {
  try {
    let avail = await Availability.findOne({ user: req.params.userId });
    if (!avail) {
      avail = { weeklySlots: [], timezone: 'UTC', bufferMinutes: 15, requireApproval: false };
    }
    res.json({ success: true, data: avail });
  } catch (error) {
    next(error);
  }
};

// Set availability
exports.setAvailability = async (req, res, next) => {
  try {
    const avail = await Availability.findOneAndUpdate(
      { user: req.user._id },
      { ...req.body, user: req.user._id },
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ success: true, data: avail });
  } catch (error) {
    next(error);
  }
};

// Get available slots for a mentor on a specific date
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { mentorId } = req.params;
    const { date, duration = 60 } = req.query;
    
    const avail = await Availability.findOne({ user: mentorId });
    if (!avail) {
      return res.json({ success: true, data: [] });
    }

    const targetDate = new Date(date);
    const dayOfWeek = targetDate.getDay();
    
    // Get day slots
    const daySlots = avail.weeklySlots.filter(s => s.day === dayOfWeek);
    if (daySlots.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Get existing bookings
    const dayStart = new Date(targetDate.setHours(0, 0, 0, 0));
    const dayEnd = new Date(targetDate.setHours(23, 59, 59, 999));
    
    const bookings = await Booking.find({
      mentor: mentorId,
      startTime: { $gte: dayStart, $lte: dayEnd },
      status: { $in: ['pending', 'confirmed'] }
    });

    // Generate available slots
    const slots = [];
    const now = new Date();
    
    daySlots.forEach(slot => {
      const [startH, startM] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);
      
      let current = new Date(date);
      current.setHours(startH, startM, 0, 0);
      
      const slotEnd = new Date(date);
      slotEnd.setHours(endH, endM, 0, 0);
      
      while (current.getTime() + duration * 60000 <= slotEnd.getTime()) {
        const sessionEnd = new Date(current.getTime() + duration * 60000);
        
        // Check if in future and no conflicts
        const isFuture = current > now;
        const hasConflict = bookings.some(b => 
          (current < b.endTime && sessionEnd > b.startTime)
        );
        
        if (isFuture && !hasConflict) {
          slots.push({
            startTime: new Date(current),
            endTime: new Date(sessionEnd)
          });
        }
        
        // Move to next slot (no buffer time)
        current = new Date(current.getTime() + duration * 60000);
      }
    });

    res.json({ success: true, data: slots });
  } catch (error) {
    next(error);
  }
};

// Create booking
exports.createBooking = async (req, res, next) => {
  try {
    const { mentorId, topic, startTime, duration, isRecurring, recurringType, occurrences } = req.body;
    
    const start = new Date(startTime);
    const end = new Date(start.getTime() + duration * 60000);
    
    // Check conflicts
    const conflict = await Booking.findOne({
      mentor: mentorId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        { startTime: { $lt: end, $gte: start } },
        { endTime: { $gt: start, $lte: end } },
        { startTime: { $lte: start }, endTime: { $gte: end } }
      ]
    });
    
    if (conflict) {
      return res.status(409).json({ success: false, message: 'Time slot already booked' });
    }

    // Generate Jitsi link
    const meetingId = `greymatter-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const meetingLink = `https://meet.jit.si/${meetingId}`;
    
    // Check if requires approval
    const avail = await Availability.findOne({ user: mentorId });
    const status = avail?.requireApproval ? 'pending' : 'confirmed';
    
    const booking = await Booking.create({
      mentor: mentorId,
      learner: req.user._id,
      topic,
      startTime: start,
      endTime: end,
      duration,
      status,
      meetingId,
      meetingLink,
      isRecurring,
      recurringType: isRecurring ? recurringType : undefined
    });

    // Create recurring sessions
    if (isRecurring && recurringType && occurrences) {
      await createRecurringBookings(booking, recurringType, occurrences);
    }

    // Send notifications
    await notifyBooking(booking, status);

    const populated = await Booking.findById(booking._id)
      .populate('mentor', 'name email avatar')
      .populate('learner', 'name email avatar');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// Get user bookings
exports.getBookings = async (req, res, next) => {
  try {
    const { role, status, mentorId } = req.query;
    
    let query = {
      $or: [{ mentor: req.user._id }, { learner: req.user._id }]
    };
    
    // If mentorId is specified, get bookings for that mentor (public view)
    if (mentorId) {
      query = { mentor: mentorId };
    } else {
      // Otherwise, get user's own bookings
      if (role === 'mentor') query = { mentor: req.user._id };
      if (role === 'learner') query = { learner: req.user._id };
    }
    
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('mentor', 'name email avatar')
      .populate('learner', 'name email avatar')
      .sort({ startTime: 1 });

    res.json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

// Update booking status
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Authorization check
    if (booking.mentor.toString() !== req.user._id.toString() &&
        booking.learner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = status;
    await booking.save();

    await notifyStatusChange(booking, status, req.user._id);

    const populated = await Booking.findById(booking._id)
      .populate('mentor', 'name email avatar')
      .populate('learner', 'name email avatar');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// Cancel booking
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.mentor.toString() !== req.user._id.toString() &&
        booking.learner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    booking.cancelledBy = req.user._id;
    booking.cancelledAt = new Date();
    await booking.save();

    const other = booking.mentor.toString() === req.user._id.toString() 
      ? booking.learner 
      : booking.mentor;
    
    const user = await User.findById(req.user._id);
    
    await Notification.create({
      recipient: other,
      sender: req.user._id,
      type: 'booking_cancelled',
      title: '❌ Session Cancelled',
      message: `${user.name} cancelled the session: ${booking.topic}`,
      link: '/scheduling'
    });

    res.json({ success: true, message: 'Booking cancelled' });
  } catch (error) {
    next(error);
  }
};

// Helper: Create recurring bookings
async function createRecurringBookings(parentBooking, type, count) {
  const bookings = [];
  let current = new Date(parentBooking.startTime);
  
  for (let i = 0; i < count - 1; i++) {
    switch (type) {
      case 'weekly':
        current.setDate(current.getDate() + 7);
        break;
      case 'biweekly':
        current.setDate(current.getDate() + 14);
        break;
      case 'monthly':
        current.setMonth(current.getMonth() + 1);
        break;
    }
    
    const end = new Date(current.getTime() + parentBooking.duration * 60000);
    
    bookings.push({
      mentor: parentBooking.mentor,
      learner: parentBooking.learner,
      topic: parentBooking.topic,
      startTime: new Date(current),
      endTime: end,
      duration: parentBooking.duration,
      status: parentBooking.status,
      meetingId: `greymatter-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      meetingLink: `https://meet.jit.si/greymatter-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      isRecurring: true,
      recurringType: type,
      parentBooking: parentBooking._id
    });
  }
  
  if (bookings.length > 0) {
    await Booking.insertMany(bookings);
  }
}

// Helper: Notify booking creation
async function notifyBooking(booking, status) {
  const learner = await User.findById(booking.learner);
  const mentor = await User.findById(booking.mentor);
  
  await Notification.create({
    recipient: booking.mentor,
    sender: booking.learner,
    type: 'booking_request',
    title: status === 'pending' ? '📅 New Booking Request' : '✅ Session Booked',
    message: `${learner.name} ${status === 'pending' ? 'requested' : 'booked'} a session: ${booking.topic}`,
    link: '/scheduling'
  });
  
  if (status === 'confirmed') {
    await Notification.create({
      recipient: booking.learner,
      sender: booking.mentor,
      type: 'booking_confirmed',
      title: '✅ Session Confirmed',
      message: `Your session with ${mentor.name} is confirmed!`,
      link: '/scheduling'
    });
  }
}

// Helper: Notify status changes
async function notifyStatusChange(booking, newStatus, updatedBy) {
  const other = booking.mentor.toString() === updatedBy.toString() 
    ? booking.learner 
    : booking.mentor;
  
  const user = await User.findById(updatedBy);
  
  const messages = {
    confirmed: `✅ ${user.name} confirmed your session: ${booking.topic}`,
    rejected: `❌ ${user.name} rejected your booking request`,
    completed: `✅ Session completed: ${booking.topic}`
  };
  
  if (messages[newStatus]) {
    await Notification.create({
      recipient: other,
      sender: updatedBy,
      type: `booking_${newStatus}`,
      title: messages[newStatus].split(':')[0],
      message: messages[newStatus],
      link: '/scheduling'
    });
  }
}
