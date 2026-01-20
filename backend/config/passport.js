const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

// Validate that Google OAuth credentials are set
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.error('❌ ERROR: Google OAuth credentials not found in .env file!');
  console.error('Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env');
  console.error('Get credentials from: https://console.cloud.google.com/apis/credentials');
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: `http://localhost:${process.env.PORT || 5000}/api/auth/google/callback`,
      proxy: true
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log('🔵 Google OAuth callback received');
        
        // Check if user already exists
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          console.log('✅ Existing Google user found:', user.email);
          // User exists, update last active and online status
          user.online = true;
          user.lastActive = new Date();
          await user.save();
          return done(null, user);
        }

        // Check if email already exists (user registered with email/password)
        const email = profile.emails[0].value;
        user = await User.findOne({ email });

        if (user) {
          console.log('🔗 Linking Google account to existing user:', email);
          // Link Google account to existing user
          user.googleId = profile.id;
          user.avatar = user.avatar || profile.photos[0]?.value;
          user.online = true;
          user.lastActive = new Date();
          await user.save();
          return done(null, user);
        }

        // Create new user
        console.log('✨ Creating new Google user:', email);
        const newUser = await User.create({
          googleId: profile.id,
          name: profile.displayName,
          email: email,
          avatar: profile.photos[0]?.value || '',
          role: 'learner',
          online: true,
          lastActive: new Date()
          // No password needed for Google OAuth users
        });

        console.log('✅ New user created successfully');
        done(null, newUser);
      } catch (error) {
        console.error('❌ Google OAuth Error:', error);
        done(error, null);
      }
    }
  )
);

module.exports = passport;
