# AI Skill Recommender - Quick Setup Guide

## 🚀 Quick Start

### 1. Backend Setup

The Gemini AI package has already been installed. To verify:
```bash
cd backend
npm list @google/generative-ai
```

### 2. Environment Configuration

The Gemini API key has been added to `backend/.env`:
```env
GEMINI_API_KEY=AIzaSyAUE9IFlxZOz9Rba5tHxA-HY9Tlea4Fiu0
```

### 3. Start the Backend

```bash
cd backend
npm start
# or
node server.js
```

The server should start on `http://localhost:5000`

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```

The app should be available at `http://localhost:5173`

### 5. Access the AI Skill Recommender

1. Log in to your account
2. Click on **"🤖 AI Match"** in the navbar
3. Start chatting with the AI!

## 💬 Example Conversations

### Example 1: Basic Skill Search
```
You: I want to learn React
AI: Let me help you find the perfect React mentors! 
    [AI searches database and analyzes your profile]
    I found 3 React experts who match your learning style...
```

### Example 2: Learning Path
```
You: Create a path to become a data scientist
AI: [AI analyzes your current skills and generates roadmap]
    Here's your personalized 6-month learning path:
    1. Foundation: Python basics (1 month)
    2. Statistics & Math (1.5 months)
    3. ML Libraries (2 months)
    4. Real Projects (1.5 months)
    
    I've found mentors for each phase...
```

### Example 3: Skill Gap Analysis
```
You: What do I need to learn for backend development?
AI: [AI analyzes your profile]
    Based on your current frontend skills, you need:
    - Node.js & Express
    - Database design (SQL/NoSQL)
    - API development
    - Authentication & security
    
    Found 5 backend developers who can help...
```

## 🔍 Debug Mode

Toggle debug mode to see the AI's function calls:
1. Click **"🔍 Show Debug"** in the header
2. See which functions the AI calls autonomously
3. View function parameters and results

## 🎯 Features to Try

### 1. Natural Conversation
Just talk naturally:
- "I'm struggling with JavaScript promises"
- "Need help with React hooks"
- "Want to learn machine learning from scratch"

### 2. Smart Matching
The AI considers:
- Your current skill level
- Learning goals and interests
- Peer ratings and experience
- Skill complementarity

### 3. Personalized Paths
Get custom learning roadmaps:
- Beginner to expert progression
- Time estimates
- Mentor recommendations for each stage

### 4. Context Awareness
The AI remembers your conversation:
- You: "I want to learn Python"
- AI: [provides recommendations]
- You: "What about advanced topics?"
- AI: [continues from context, suggests advanced Python]

## 🛠️ Technical Details

### Files Created

**Backend:**
- `backend/services/geminiAIService.js` - Agentic AI engine
- `backend/controllers/skillRecommenderController.js` - Request handling
- `backend/routes/skillRecommender.js` - API routes
- `backend/.env` - Gemini API key

**Frontend:**
- `frontend/src/pages/SkillRecommender.jsx` - Chat UI
- `frontend/src/pages/SkillRecommender.css` - Styling
- `frontend/src/App.jsx` - Route added
- `frontend/src/components/Navbar.jsx` - Link added

### API Endpoints

- `POST /api/skill-recommender/chat` - Send message to AI
- `POST /api/skill-recommender/clear` - Clear conversation
- `GET /api/skill-recommender/status` - Get conversation status

### AI Functions (Tools)

The AI can autonomously call these functions:
1. **searchUsersBySkills** - Find users with specific skills
2. **analyzeUserProfile** - Analyze user's learning profile
3. **getSkillComplementarity** - Calculate match scores
4. **recommendLearningPath** - Generate learning roadmaps

## 🎨 UI Features

- 🌙 **Dark theme** with gradient backgrounds
- 💬 **Real-time chat** with smooth animations
- 👤 **User avatars** from profile pictures
- 🤖 **AI avatar** with typing indicator
- 💡 **Suggested prompts** for first-time users
- 🔍 **Debug mode** to see AI's actions
- 📱 **Responsive design** for mobile

## 🚨 Troubleshooting

### Issue: "Failed to get AI response"
**Solution:** Check that:
1. Backend server is running
2. `GEMINI_API_KEY` is set in `backend/.env`
3. API key is valid (test at https://aistudio.google.com)

### Issue: "No matching users found"
**Solution:** 
1. Ensure MongoDB has user data with skills
2. Try broader skill terms (e.g., "web development" instead of "Next.js 14")

### Issue: Chat doesn't load
**Solution:**
1. Check browser console for errors
2. Verify `/api/skill-recommender/status` endpoint is accessible
3. Clear browser cache and reload

## 📊 Monitoring AI Behavior

Watch the terminal logs to see:
- Function calls being executed
- Database queries
- AI decision-making process

Example log:
```
Executing function: searchUsersBySkills { skills: ['React', 'JavaScript'], limit: 5 }
Executing function: analyzeUserProfile { userId: '507f1f77bcf86cd799439011' }
```

## 🎓 Best Practices

### For Users
1. Be specific about learning goals
2. Mention your experience level
3. Ask follow-up questions
4. Use the suggested prompts to start

### For Developers
1. Monitor function call patterns
2. Add new functions to expand capabilities
3. Fine-tune system prompts for better responses
4. Store conversations in database for persistence

## 🔐 Security Notes

- API key stored securely in `.env`
- User data accessed only when needed
- Conversation history temporary (in-memory)
- Function calls logged for transparency

## 🎉 What Makes This Agentic?

Unlike traditional chatbots that follow scripts:
- **Decides** which tools to use autonomously
- **Executes** multiple function calls in parallel
- **Interprets** results and synthesizes responses
- **Adapts** strategy based on function outputs
- **Maintains** context across conversations

## 📚 Learn More

- Read `AI_SKILL_RECOMMENDER.md` for detailed architecture
- Check Gemini AI docs: https://ai.google.dev/docs
- Explore function calling: https://ai.google.dev/docs/function_calling

---

**Ready to find your perfect learning match? Click "🤖 AI Match" in the navbar!** 🚀
