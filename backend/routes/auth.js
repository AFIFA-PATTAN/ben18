const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const {
  register,
  login,
  getMe,
  updateProfile,
  logout
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Regular auth routes
router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/logout', protect, logout);

// Google OAuth routes
router.get('/google',
  (req, res, next) => {
    console.log('🔵 Initiating Google OAuth...');
    next();
  },
  passport.authenticate('google', {
    scope: ['profile', 'email']
  })
);

// Google OAuth callback - handles redirect from Google
router.get('/google/callback',
  (req, res, next) => {
    console.log('🔵 Google callback received');
    next();
  },
  passport.authenticate('google', {
    failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=google_auth_failed`,
    session: false
  }),
  (req, res) => {
    try {
      console.log('✅ Google authentication successful for:', req.user.email);
      
      // Generate JWT token
      const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
      });

      console.log('✅ JWT token generated, redirecting to frontend');
      
      // Redirect to frontend with token (frontend runs on port 5173)
      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/google/success?token=${token}`;
      console.log('🔗 Redirecting to:', redirectUrl);
      
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('❌ Error in Google callback:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=token_generation_failed`);
    }
  }
);

module.exports = router;
