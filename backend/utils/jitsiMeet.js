const crypto = require('crypto');

/**
 * Generate a Jitsi Meet room name from session ID
 * @param {string} sessionId - The MongoDB session ID
 * @returns {string} - A unique Jitsi room name
 */
function generateJitsiRoomName(sessionId) {
  // Create a hash from the session ID for uniqueness
  const hash = crypto
    .createHash('md5')
    .update(sessionId)
    .digest('hex')
    .substring(0, 12);

  // Format as GreyMatterConnect-{hash} for branded room names
  return `GreyMatterConnect-${hash}`;
}

/**
 * Generate Jitsi room name with custom prefix
 * @param {string} sessionId - The MongoDB session ID
 * @param {string} topic - Session topic for more readable room names
 * @returns {string} - A Jitsi room name
 */
function generateJitsiRoomNameWithTopic(sessionId, topic = '') {
  const hash = crypto
    .createHash('md5')
    .update(sessionId)
    .digest('hex')
    .substring(0, 8);

  // Sanitize topic for room name (remove special chars, spaces)
  const sanitizedTopic = topic
    .replace(/[^a-zA-Z0-9]/g, '')
    .substring(0, 20);

  if (sanitizedTopic) {
    return `GMC-${sanitizedTopic}-${hash}`;
  }

  return `GreyMatterConnect-${hash}`;
}

module.exports = {
  generateJitsiRoomName,
  generateJitsiRoomNameWithTopic,
};
