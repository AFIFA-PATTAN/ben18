# Feedback Route Fix - Instructions

## Issues Fixed ✅

1. **Missing Route Registration**: Added `/api/feedback` route to `server.js`
2. **Missing Import**: Fixed `mongoose` import in `feedbackController.js` (was at bottom, moved to top)
3. **Also Added**: `/api/scheduling` and `/api/notifications` routes that were missing

## Changes Made

### 1. `backend/server.js`
Added the following routes:
```javascript
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/scheduling', require('./routes/scheduling'));
app.use('/api/notifications', require('./routes/notifications'));
```

### 2. `backend/controllers/feedbackController.js`
Moved `mongoose` import to the top of the file where it belongs.

## How to Start the Server

### Step 1: Stop Any Running Server
If you have a terminal running the backend, press `Ctrl+C` to stop it.

### Step 2: Navigate to Backend Directory
```powershell
cd "c:\Users\Dell\Desktop\Ben18 (2)\Ben18\backend"
```

### Step 3: Start the Server
```powershell
npm run dev
```

### Step 4: Verify Server is Running
You should see:
```
Server running on port 5000
Connected to MongoDB
```

### Step 5: Test the Feedback Route
The feedback submission should now work! When you submit feedback from the Peers page, it will POST to:
```
http://localhost:5000/api/feedback
```

## Troubleshooting

### If you still get "Connection Refused" error:
1. Check if MongoDB is running
2. Check if the backend server started successfully
3. Check the console for any error messages
4. Verify `.env` file has correct MongoDB connection string

### If you get "Route not found":
1. Make sure you restarted the server after making the changes
2. Check that all route files exist in `backend/routes/`
3. Verify the route imports in `server.js`

### If you get authentication errors:
1. Make sure you're logged in on the frontend
2. Check that the JWT token is being sent in the request headers

## API Endpoints Now Available

✅ `POST /api/feedback` - Create feedback
✅ `GET /api/feedback/user/:userId` - Get feedback for a user
✅ `GET /api/feedback/given` - Get feedback given by current user
✅ `PUT /api/feedback/:id` - Update feedback
✅ `DELETE /api/feedback/:id` - Delete feedback

## Next Steps

1. Restart your backend server
2. Make sure MongoDB is running
3. Try submitting feedback from the Peers page
4. Check the Network tab in browser DevTools to see the request/response

---

**Note**: If the server still doesn't start, check the backend terminal for specific error messages and share them for further troubleshooting.
