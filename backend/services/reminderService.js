const cron = require('node-cron');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const User = require('../models/User');

let job = null;

const startReminderService = () => {
  if (job) return;
  
  // Run every 5 minutes
  job = cron.schedule('*/5 * * * *', async () => {
    await sendReminders();
  });
  
  console.log('✅ Reminder service started');
};

const sendReminders = async () => {
  try {
    const now = new Date();
    const bookings = await Booking.find({
      status: 'confirmed',
      startTime: { $gt: now }
    }).populate('mentor learner');

    for (const booking of bookings) {
      const timeUntil = booking.startTime - now;
      const hoursUntil = timeUntil / (1000 * 60 * 60);
      const minsUntil = timeUntil / (1000 * 60);

      // 24h reminder
      if (hoursUntil <= 24 && hoursUntil > 23.9 && !hasReminder(booking, '24h')) {
        await sendReminder(booking, '24h', 'Your session is tomorrow!');
      }
      
      // 1h reminder
      if (hoursUntil <= 1 && hoursUntil > 0.95 && !hasReminder(booking, '1h')) {
        await sendReminder(booking, '1h', 'Your session starts in 1 hour');
      }
      
      // 15m reminder
      if (minsUntil <= 15 && minsUntil > 14 && !hasReminder(booking, '15m')) {
        await sendReminder(booking, '15m', 'Your session starts in 15 minutes! Ready to join?');
      }
      
      // Auto-complete past sessions
      if (now > booking.endTime) {
        booking.status = 'completed';
        await booking.save();
        await sendFeedbackRequest(booking);
      }
    }
  } catch (error) {
    console.error('Reminder error:', error);
  }
};

const hasReminder = (booking, type) => {
  return booking.reminders?.some(r => r.type === type);
};

const sendReminder = async (booking, type, message) => {
  try {
    for (const userId of [booking.mentor._id, booking.learner._id]) {
      await Notification.create({
        recipient: userId,
        sender: userId,
        type: 'session_reminder',
        title: `⏰ Session Reminder`,
        message: `${message}\n${booking.topic}`,
        link: '/scheduling',
        priority: type === '15m' ? 'high' : 'normal'
      });
    }
    
    booking.reminders = booking.reminders || [];
    booking.reminders.push({ type, sentAt: new Date() });
    await booking.save();
  } catch (error) {
    console.error('Send reminder error:', error);
  }
};

const sendFeedbackRequest = async (booking) => {
  try {
    await Notification.create({
      recipient: booking.learner._id,
      sender: booking.mentor._id,
      type: 'feedback_request',
      title: '⭐ Rate Your Session',
      message: `How was your session with ${booking.mentor.name}?`,
      link: '/feedback'
    });
    
    await Notification.create({
      recipient: booking.mentor._id,
      sender: booking.learner._id,
      type: 'feedback_request',
      title: '⭐ Rate Your Session',
      message: `How was your session with ${booking.learner.name}?`,
      link: '/feedback'
    });
  } catch (error) {
    console.error('Send feedback error:', error);
  }
};

module.exports = { startReminderService };
