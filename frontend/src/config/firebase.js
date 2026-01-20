// Google OAuth Configuration
// Using Passport.js OAuth flow with redirect (simpler than Firebase)

const BACKEND_URL = 'http://localhost:5000';

// Sign in with Google using backend OAuth flow
export const signInWithGoogle = async () => {
  try {
    console.log('Redirecting to Google OAuth...');
    
    // Redirect to backend OAuth endpoint
    // The backend will handle the OAuth flow with Google
    // and redirect back to /auth/google/success or /auth/google/failure
    window.location.href = `${BACKEND_URL}/api/auth/google`;
    
    return {
      success: true,
      redirect: true
    };
  } catch (error) {
    console.error('Google OAuth redirect error:', error);
    return {
      success: false,
      error: 'Failed to initiate Google sign-in'
    };
  }
};

// Sign out - handled by backend
export const signOutGoogle = async () => {
  // Backend handles session cleanup
  return { success: true };
};

// No Firebase initialization needed
export const auth = null;
export const googleProvider = null;

export default {
  signInWithGoogle,
  signOutGoogle
};
