# 🔑 How to Get a Real Gemini API Key

## Step 1: Visit Google AI Studio
Go to: **https://aistudio.google.com/app/apikey**

## Step 2: Sign In
- Use your Google account
- Accept terms of service

## Step 3: Create API Key
1. Click **"Create API Key"** button
2. Select **"Create API key in new project"** (or use existing)
3. Copy your new API key (starts with `AIza...`)

## Step 4: Update Your .env File
Replace the current key in `backend/.env`:

```env
# Replace this line:
GEMINI_API_KEY=AIzaSyAUE9IFlxZOz9Rba5tHxA-HY9Tlea4Fiu0

# With your new key:
GEMINI_API_KEY=your_actual_key_here

# AND set this to false:
USE_MOCK_AI=false
```

## Step 5: Restart Your Backend
```bash
cd backend
npm start
```

## Step 6: Test It!
```bash
cd backend
node test-gemini.js
```

You should see: ✅ Gemini AI is working correctly!

---

## 🚀 Quick Test (If You Want To Try Now)

I can help you test with the current key first, but it will likely fail since the key appears invalid.

Would you like me to:
1. **Wait for you to get a real API key** (recommended)
2. **Disable mock mode now** and see what happens (will show errors)
3. **Keep mock mode** until you're ready

Let me know what you prefer!
