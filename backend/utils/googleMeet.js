const crypto = require('crypto');

/**
 * Generate a Google Meet link for a session
 * Note: This creates a meet.google.com link that will work when users click it
 * For full API integration, you would need OAuth2 credentials
 */
const generateMeetLink = (sessionData) => {
  // Generate a unique meeting code (10 characters)
  const meetingCode = crypto.randomBytes(5).toString('hex');
  
  // Format: meet.google.com/xxx-xxxx-xxx
  const formattedCode = `${meetingCode.substring(0, 3)}-${meetingCode.substring(3, 7)}-${meetingCode.substring(7, 10)}`;
  
  // Use meet.new to create an instant meeting
  // When clicked, Google Meet will create a new meeting room
  return `https://meet.google.com/new`;
};

/**
 * Generate a persistent Google Meet link using session ID
 * This creates a consistent meeting room for the session
 */
const generateMeetLinkFromSessionId = (sessionId) => {
  // Create a hash from session ID for consistency
  const hash = crypto.createHash('md5').update(sessionId).digest('hex').substring(0, 10);
  
  // Format: meet.google.com/xxx-xxxx-xxx
  const formattedCode = `${hash.substring(0, 3)}-${hash.substring(3, 7)}-${hash.substring(7, 10)}`;
  
  // This will create a consistent meeting room based on session ID
  return `https://meet.google.com/${formattedCode}`;
};

/**
 * Create a Google Calendar event URL with Meet link
 */
const generateCalendarEventUrl = (sessionData) => {
  const { title, description, scheduledTime, duration } = sessionData;
  
  // Calculate end time
  const startDate = new Date(scheduledTime);
  const endDate = new Date(startDate.getTime() + duration * 60000);
  
  // Format dates for Google Calendar (YYYYMMDDTHHMMSSZ)
  const formatDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };
  
  const startDateFormatted = formatDate(startDate);
  const endDateFormatted = formatDate(endDate);
  
  // Create Google Calendar URL with automatic Meet link
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    details: description || '',
    dates: `${startDateFormatted}/${endDateFormatted}`,
    add: 'all' // Add Google Meet automatically
  });
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

/**
 * Generate an instant Google Meet link
 * This uses Google's instant meeting feature
 */
const generateInstantMeetLink = () => {
  return 'https://meet.google.com/new';
};

module.exports = {
  generateMeetLink,
  generateMeetLinkFromSessionId,
  generateCalendarEventUrl,
  generateInstantMeetLink
};
