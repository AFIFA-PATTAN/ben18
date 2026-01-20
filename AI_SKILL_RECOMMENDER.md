# AI Skill Recommender - Agentic AI System

## Overview

The AI Skill Recommender is an intelligent, agentic AI system powered by Google's Gemini 1.5 Flash model. It helps users find the perfect learning peers by analyzing their needs, searching the database, and providing personalized recommendations.

## 🤖 What is Agentic AI?

Agentic AI refers to AI systems that can:
- **Act autonomously** to achieve goals
- **Use tools and functions** to gather information
- **Make decisions** based on context
- **Execute multi-step workflows** without human intervention
- **Adapt** their approach based on results

Our AI Skill Recommender is truly agentic because it:
1. Understands user requests in natural language
2. Decides which tools to use (analyze profiles, search users, calculate matches)
3. Executes function calls autonomously
4. Interprets results and provides personalized recommendations
5. Maintains conversation context across multiple interactions

## 🎯 Features

### Intelligent Capabilities
- **Natural Language Understanding**: Chat naturally about learning goals
- **User Profile Analysis**: Automatically analyzes user skills, experience, and learning patterns
- **Smart Peer Search**: Searches database for users with complementary skills
- **Skill Complementarity Scoring**: Calculates how well peers match learning needs
- **Learning Path Generation**: Creates personalized step-by-step learning roadmaps
- **Context Awareness**: Remembers conversation history for better recommendations

### Agentic Functions (Tools)

The AI has access to these functions and decides when to use them:

1. **searchUsersBySkills**
   - Searches for users with specific skills
   - Returns ranked results with ratings and experience

2. **analyzeUserProfile**
   - Analyzes user's current skills and goals
   - Examines learning history and session patterns

3. **getSkillComplementarity**
   - Calculates match scores between user and potential peers
   - Identifies complementary skills and coverage

4. **recommendLearningPath**
   - Generates structured learning roadmaps
   - Suggests progression from beginner to advanced

## 🏗️ Architecture

### Backend Components

```
backend/
├── services/
│   └── geminiAIService.js          # Agentic AI engine with function calling
├── controllers/
│   └── skillRecommenderController.js # Request handling and session management
└── routes/
    └── skillRecommender.js          # API endpoints
```

#### Key Technologies
- **Google Generative AI SDK** (`@google/generative-ai`)
- **Gemini 1.5 Flash** model with function calling
- **MongoDB** for user and session data
- **Express.js** for API routing

### Frontend Components

```
frontend/
└── src/
    └── pages/
        ├── SkillRecommender.jsx     # Chat interface
        └── SkillRecommender.css     # Modern UI styling
```

#### UI Features
- Real-time chat interface
- Typing indicators
- Function call transparency (debug mode)
- Suggested prompts
- Message history
- Responsive design

## 🚀 How It Works

### Agentic Workflow

```
User Input
    ↓
[Gemini AI receives message]
    ↓
[AI analyzes intent and decides which functions to call]
    ↓
[Executes function calls in parallel]
    ├── searchUsersBySkills
    ├── analyzeUserProfile
    ├── getSkillComplementarity
    └── recommendLearningPath
    ↓
[AI receives function results]
    ↓
[AI synthesizes data into natural response]
    ↓
User receives personalized recommendation
```

### Example Interaction

**User**: "I want to learn React and modern web development"

**AI Actions** (autonomous):
1. Calls `analyzeUserProfile` to understand current skills
2. Calls `searchUsersBySkills` for React experts
3. Calls `getSkillComplementarity` to rank matches
4. Calls `recommendLearningPath` to create roadmap

**AI Response**: 
"Based on your profile, I found 5 React experts who can help! Here's your personalized learning path:
1. Start with Sarah (4.8★) - React fundamentals
2. Progress to Mike (4.9★) - Advanced hooks and state management
3. Master with Emma (5.0★) - Production-ready applications

Your estimated learning time: 3 months. Ready to connect?"

## 📡 API Endpoints

### POST `/api/skill-recommender/chat`
Send a message to the AI recommender.

**Request**:
```json
{
  "message": "I want to learn Python and machine learning"
}
```

**Response**:
```json
{
  "success": true,
  "response": "AI's natural language response...",
  "functionCalls": [
    {
      "name": "searchUsersBySkills",
      "args": { "skills": ["Python", "Machine Learning"], "limit": 5 },
      "result": { "success": true, "users": [...] }
    }
  ],
  "timestamp": "2025-10-18T12:00:00.000Z"
}
```

### POST `/api/skill-recommender/clear`
Clear conversation history.

### GET `/api/skill-recommender/status`
Check conversation status.

## 🎨 User Interface

### Chat Interface
- **Modern dark theme** with gradient backgrounds
- **Real-time messaging** with smooth animations
- **User avatars** from profile pictures
- **AI avatar** with animated typing indicator
- **Function call transparency** (toggle debug mode to see AI's decision-making)

### Suggested Prompts
First-time users see helpful starter prompts:
- "I want to learn React and modern web development"
- "Help me find peers who know Python and machine learning"
- "I'm a beginner looking to learn JavaScript"
- "Show me advanced developers who can teach DevOps"

## 🔧 Configuration

### Environment Variables

Add to `backend/.env`:
```env
GEMINI_API_KEY=AIzaSyAUE9IFlxZOz9Rba5tHxA-HY9Tlea4Fiu0
```

### Model Configuration

The AI uses `gemini-1.5-flash` for:
- Fast response times (< 2 seconds)
- Function calling capabilities
- Context-aware conversations
- Multi-turn dialogue

## 💡 Usage Examples

### Basic Skill Search
```
User: "I need help learning JavaScript"
AI: [Analyzes profile] → [Searches for JS experts] → [Ranks matches]
AI: "I found 3 JavaScript experts perfect for your level..."
```

### Advanced Learning Path
```
User: "Create a path to become a full-stack developer"
AI: [Analyzes current skills] → [Generates learning path] → [Finds mentors for each stage]
AI: "Here's your 6-month roadmap with mentor recommendations for each phase..."
```

### Skill Gap Analysis
```
User: "What skills am I missing for data science?"
AI: [Analyzes profile] → [Calculates skill gaps] → [Recommends learning order]
AI: "You have Python but need: Statistics, ML libraries, Data visualization..."
```

## 🎯 Benefits

### For Learners
- **Personalized matches** based on actual skills and goals
- **Smart recommendations** that understand context
- **Learning roadmaps** with clear progression
- **Time estimates** for achieving goals

### For the Platform
- **Increased engagement** through intelligent matching
- **Better outcomes** with structured learning paths
- **Data-driven insights** from AI interactions
- **Scalable solution** that improves with usage

## 🔐 Privacy & Security

- Conversation history stored **temporarily** in memory
- User data accessed **only when needed** via function calls
- API key **secured** in environment variables
- Function calls **logged** for transparency

## 🚀 Future Enhancements

1. **Persistent Conversation Storage** (Redis/MongoDB)
2. **Multi-language Support**
3. **Voice Input/Output**
4. **Calendar Integration** (auto-schedule sessions)
5. **Success Prediction** (ML-based match quality scores)
6. **Group Learning Recommendations** (find study groups)
7. **Skill Trend Analysis** (popular/emerging skills)
8. **Automated Follow-ups** (check learning progress)

## 📊 Performance

- **Response Time**: < 2 seconds average
- **Function Calls**: 1-4 per interaction
- **Context Window**: 1M tokens (Gemini 1.5)
- **Conversation History**: Unlimited (stored per session)

## 🤝 Contributing

To extend the AI's capabilities, add new functions to `geminiAIService.js`:

```javascript
{
  name: 'yourNewFunction',
  description: 'What it does...',
  parameters: {
    type: 'object',
    properties: { /* ... */ },
    required: [ /* ... */ ]
  }
}
```

Then implement the function and add it to the router.

## 📝 License

Part of the GreyMatter Connect platform.

---

**Built with ❤️ using Google Gemini AI and agentic principles**
