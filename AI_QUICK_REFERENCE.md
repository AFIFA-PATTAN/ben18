# 🚀 Quick Reference - AI Skill Recommender

## Access the Feature
1. Login to your account
2. Click **"🤖 AI Match"** in navbar
3. Start chatting!

## Example Prompts to Try

### Beginner Friendly
- "I want to learn React"
- "Help me get started with Python"
- "I'm new to web development"
- "Teach me the basics of JavaScript"

### Specific Skills
- "I need to learn Node.js and Express"
- "Help me find Python and machine learning experts"
- "Looking for mentors in data science"
- "Want to learn DevOps and cloud computing"

### Learning Paths
- "Create a roadmap to become a full-stack developer"
- "How do I become a data scientist?"
- "Path to learn mobile app development"
- "Guide me from beginner to advanced React"

### Skill Analysis
- "What skills do I need for backend development?"
- "Analyze my profile and suggest improvements"
- "What am I missing to become a senior developer?"
- "Compare my skills to industry standards"

## Debug Mode
- Click **"🔍 Show Debug"** to see AI's function calls
- Watch the AI autonomously:
  - Search the database
  - Analyze profiles
  - Calculate match scores
  - Generate learning paths

## Clear Conversation
- Click **"🗑️ Clear"** to start fresh
- Resets conversation context
- Keeps your profile data

## API Endpoints (for developers)

```bash
# Send message to AI
POST http://localhost:5000/api/skill-recommender/chat
Body: { "message": "I want to learn React" }
Headers: Authorization: Bearer <token>

# Clear conversation
POST http://localhost:5000/api/skill-recommender/clear
Headers: Authorization: Bearer <token>

# Check status
GET http://localhost:5000/api/skill-recommender/status
Headers: Authorization: Bearer <token>
```

## Files to Know

### Backend
- `backend/services/geminiAIService.js` - AI engine
- `backend/controllers/skillRecommenderController.js` - Request handler
- `backend/routes/skillRecommender.js` - API routes
- `backend/.env` - API key (GEMINI_API_KEY)

### Frontend
- `frontend/src/pages/SkillRecommender.jsx` - Chat UI
- `frontend/src/pages/SkillRecommender.css` - Styling

## Troubleshooting

### "Failed to get AI response"
→ Check backend is running and API key is set

### "No matching users found"
→ Try broader skills or ensure database has users with skills

### Chat not loading
→ Clear browser cache and check console for errors

## Key Features

✅ Natural language understanding
✅ Autonomous tool selection
✅ Real-time recommendations
✅ Skill complementarity scoring
✅ Learning path generation
✅ Conversation context
✅ Debug transparency
✅ User avatars
✅ Mobile responsive

## AI's Tools (Autonomous)

1. **searchUsersBySkills** - Find matching peers
2. **analyzeUserProfile** - Understand your skills
3. **getSkillComplementarity** - Calculate match quality
4. **recommendLearningPath** - Generate roadmaps

## Response Time
- Average: < 2 seconds
- Depends on: number of function calls, database size

## Conversation Flow
1. You type message
2. AI analyzes intent
3. AI decides which tools to use
4. AI calls tools autonomously
5. AI synthesizes results
6. You get personalized response

## Tips for Best Results

### Be Specific
❌ "I want to learn programming"
✅ "I want to learn React for web development"

### Mention Experience
❌ "Teach me Python"
✅ "I'm a beginner, teach me Python basics"

### Ask Follow-ups
✅ "Tell me more about the first recommendation"
✅ "What about advanced topics?"
✅ "Can you create a learning path for this?"

### Use Context
The AI remembers your conversation!
1st: "I want to learn React"
2nd: "What about advanced patterns?" ← AI knows you mean React

## Documentation Files

- `AI_IMPLEMENTATION_SUMMARY.md` - Complete overview
- `AI_SKILL_RECOMMENDER.md` - Technical architecture
- `AI_SKILL_RECOMMENDER_SETUP.md` - Setup instructions
- `AI_QUICK_REFERENCE.md` - This file

---

**Happy Learning! 🎓**
