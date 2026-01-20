const admin = require('firebase-admin');

// Initialize Firebase Admin
// In production, use a service account key file
// For development, we'll use the API key-based initialization
try {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID || "your-project-id",
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL || "firebase-adminsdk@your-project-id.iam.gserviceaccount.com",
      privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : ""
    })
  });
  console.log('Firebase Admin initialized successfully');
} catch (error) {
  console.log('Firebase Admin initialization skipped (optional):', error.message);
}

module.exports = admin;
