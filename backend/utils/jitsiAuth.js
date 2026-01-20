const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token for Jitsi Meet authentication
 * @param {Object} params - Token parameters
 * @param {string} params.roomName - Jitsi room name
 * @param {string} params.userId - User's MongoDB ID
 * @param {string} params.userName - User's display name
 * @param {string} params.userEmail - User's email
 * @param {string} params.userAvatar - User's avatar URL
 * @param {boolean} params.isModerator - Whether user is moderator
 * @returns {string} - JWT token
 */
function generateJitsiToken({
  roomName,
  userId,
  userName,
  userEmail,
  userAvatar,
  isModerator = false
}) {
  // Jitsi configuration
  const APP_ID = process.env.JITSI_APP_ID || 'greymatter_connect';
  const APP_SECRET = process.env.JITSI_SECRET || 'greymatter_secret_key_change_in_production';
  
  const now = Math.floor(Date.now() / 1000);
  
  // JWT payload for Jitsi
  const payload = {
    // Context for Jitsi
    context: {
      user: {
        id: userId,
        name: userName,
        email: userEmail,
        avatar: userAvatar || `https://ui-avatars.com/api/?name=${userName}&background=667eea&color=fff`,
        moderator: isModerator ? 'true' : 'false'
      },
      features: {
        livestreaming: isModerator,
        recording: isModerator,
        transcription: false,
        'outbound-call': false
      }
    },
    // Standard JWT claims
    aud: APP_ID,
    iss: APP_ID,
    sub: 'meet.jit.si', // Or your custom Jitsi domain
    room: roomName,
    exp: now + (24 * 60 * 60), // Token expires in 24 hours
    nbf: now - 10, // Not before (allow 10 seconds clock skew)
    iat: now
  };

  // For moderator, add additional claims
  if (isModerator) {
    payload.moderator = true;
  }

  // Generate and return JWT
  const token = jwt.sign(payload, APP_SECRET, {
    algorithm: 'HS256'
  });

  return token;
}

/**
 * Generate Jitsi configuration URL with JWT
 * @param {Object} params - Configuration parameters
 * @returns {Object} - Jitsi configuration with JWT
 */
function generateJitsiConfig({
  roomName,
  userId,
  userName,
  userEmail,
  userAvatar,
  isModerator = false
}) {
  const token = generateJitsiToken({
    roomName,
    userId,
    userName,
    userEmail,
    userAvatar,
    isModerator
  });

  return {
    roomName,
    token,
    domain: 'meet.jit.si', // Change to your domain if self-hosting
    configOverwrite: {
      startWithAudioMuted: false,
      startWithVideoMuted: false,
      prejoinPageEnabled: false,
      disableModeratorIndicator: false,
      enableEmailInStats: false,
    },
    interfaceConfigOverwrite: {
      SHOW_JITSI_WATERMARK: false,
      SHOW_WATERMARK_FOR_GUESTS: false,
      DEFAULT_BACKGROUND: '#1a1a2e',
      MOBILE_APP_PROMO: false,
      DISABLE_JOIN_LEAVE_NOTIFICATIONS: true
    },
    userInfo: {
      displayName: userName,
      email: userEmail
    }
  };
}

/**
 * Verify a Jitsi JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} - Decoded token payload
 */
function verifyJitsiToken(token) {
  const APP_SECRET = process.env.JITSI_SECRET || 'greymatter_secret_key_change_in_production';
  
  try {
    const decoded = jwt.verify(token, APP_SECRET);
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

module.exports = {
  generateJitsiToken,
  generateJitsiConfig,
  verifyJitsiToken
};
