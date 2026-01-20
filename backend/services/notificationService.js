const Notification = require('../models/Notification');
const Session = require('../models/Session');
const User = require('../models/User');

// Create reminders for a session (called when session is created or user joins)
// Note: Actual notifications are sent by the automated scheduler
async function createRemindersForSession(sessionId) {
  try {
    const session = await Session.findById(sessionId);
    
    if (!session) {
      throw new Error('Session not found');
    }

    // No need to create individual reminders anymore
    // The automated scheduler will handle all three phases:
    // 1. Upcoming Session (24h before)
    // 2. Session is LIVE (at scheduled time)
    // 3. We Missed You (after session ends)
    
    console.log(`Session ${sessionId} registered for automated phase notifications`);
  } catch (error) {
    console.error('Error registering session for notifications:', error);
    throw error;
  }
}

// Send pending reminders (kept for backward compatibility)
async function sendPendingReminders() {
  // This function is no longer needed with the new three-phase system
  // but kept for backward compatibility
  console.log('Old reminder system deprecated - using three-phase notifications instead');
}

// Check for sessions in different phases and notify all participants
async function notifySessionPhases() {
  try {
    const now = new Date();
    
    // ==========================================
    // PHASE 1: UPCOMING SESSION (24 hours before)
    // ==========================================
    const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const twentyFourHoursWindow = new Date(now.getTime() + 24 * 60 * 60 * 1000 + 5 * 60000); // 5 min window
    
    const upcomingSessions = await Session.find({
      status: 'scheduled',
      scheduledTime: {
        $gte: twentyFourHoursLater,
        $lte: twentyFourHoursWindow
      }
    }).populate('host', 'name')
      .populate('participants.user', 'name');

    for (const session of upcomingSessions) {
      try {
        const allUserIds = [session.host._id, ...session.participants.map(p => p.user._id)];

        for (const userId of allUserIds) {
          // Check if notification already sent
          const existingNotification = await Notification.findOne({
            user: userId,
            session: session._id,
            type: 'session-upcoming',
            createdAt: { $gte: new Date(now.getTime() - 30 * 60000) }
          });

          if (!existingNotification) {
            await Notification.create({
              user: userId,
              type: 'session-upcoming',
              title: '📅 Upcoming Session',
              message: `Reminder: Your session "${session.title}" is scheduled for tomorrow at ${new Date(session.scheduledTime).toLocaleTimeString()}`,
              link: `/sessions/${session._id}`,
              session: session._id,
              read: false
            });
          }
        }

        console.log(`📅 Sent "Upcoming Session" notifications for session ${session._id}`);
      } catch (error) {
        console.error(`Error sending upcoming notification for session ${session._id}:`, error);
      }
    }

    // ==========================================
    // PHASE 2: SESSION IS LIVE (at scheduled time)
    // ==========================================
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60000);
    
    const liveSessions = await Session.find({
      status: 'scheduled',
      scheduledTime: {
        $gte: fiveMinutesAgo,
        $lte: now
      }
    }).populate('host', 'name')
      .populate('participants.user', 'name');

    for (const session of liveSessions) {
      try {
        // Update session status to active
        session.status = 'active';
        await session.save();

        const allUserIds = [session.host._id, ...session.participants.map(p => p.user._id)];

        for (const userId of allUserIds) {
          // Check if notification already sent
          const existingNotification = await Notification.findOne({
            user: userId,
            session: session._id,
            type: 'session-live',
            createdAt: { $gte: fiveMinutesAgo }
          });

          if (!existingNotification) {
            await Notification.create({
              user: userId,
              type: 'session-live',
              title: '🔴 Session is LIVE!',
              message: `Your session "${session.title}" is live now! Join immediately.`,
              link: `/sessions/${session._id}`,
              session: session._id,
              read: false
            });
          }
        }

        console.log(`🔴 Sent "Session is LIVE" notifications for session ${session._id} - Status changed to active`);
      } catch (error) {
        console.error(`Error sending live notification for session ${session._id}:`, error);
      }
    }

    // ==========================================
    // PHASE 3: WE MISSED YOU (after session ends)
    // ==========================================
    const activeSessions = await Session.find({
      status: 'active',
      scheduledTime: {
        $lte: now
      }
    }).populate('host', 'name')
      .populate('participants.user', 'name');

    for (const session of activeSessions) {
      try {
        const sessionEnd = new Date(session.scheduledTime.getTime() + session.duration * 60000);
        
        // If session has ended
        if (now >= sessionEnd) {
          // Mark session as completed
          session.status = 'completed';
          await session.save();

          const allUserIds = [session.host._id, ...session.participants.map(p => p.user._id)];

          for (const userId of allUserIds) {
            // Check if notification already sent
            const existingNotification = await Notification.findOne({
              user: userId,
              session: session._id,
              type: 'session-missed',
              createdAt: { $gte: new Date(now.getTime() - 15 * 60000) }
            });

            if (!existingNotification) {
              await Notification.create({
                user: userId,
                type: 'session-missed',
                title: '😔 We Missed You in the Session',
                message: `The session "${session.title}" has ended. We hope to see you in the next one!`,
                link: `/sessions/${session._id}`,
                session: session._id,
                read: false
              });
            }
          }

          console.log(`😔 Sent "We Missed You" notifications for session ${session._id} - Status changed to completed`);
        }
      } catch (error) {
        console.error(`Error sending missed notification for session ${session._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error checking session phases:', error);
  }
}

// Start the notification scheduler
function startReminderScheduler() {
  // Check for session phases (upcoming, live, missed) every minute
  setInterval(notifySessionPhases, 60000);
  
  console.log('Session phase monitor started - checking every 60 seconds');
  console.log('Three-phase notifications active:');
  console.log('  📅 Phase 1: Upcoming Session (24 hours before)');
  console.log('  🔴 Phase 2: Session is LIVE (at scheduled time)');
  console.log('  😔 Phase 3: We Missed You (after session ends)');
}

module.exports = {
  createRemindersForSession,
  notifySessionPhases,
  startReminderScheduler
};
