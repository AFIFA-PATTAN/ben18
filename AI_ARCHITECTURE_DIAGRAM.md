# AI Skill Recommender - System Architecture

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                  (React - SkillRecommender.jsx)                 │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐          │
│  │   Chat      │  │   Typing    │  │   Function   │          │
│  │  Messages   │  │  Indicator  │  │   Call View  │          │
│  └─────────────┘  └─────────────┘  └──────────────┘          │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              Message Input + Send Button                │  │
│  └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                    ┌──────────────────┐
                    │   API Request    │
                    │ (Authenticated)  │
                    └──────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API LAYER                          │
│                   (Express.js Router)                           │
│                                                                 │
│  POST /api/skill-recommender/chat                              │
│  POST /api/skill-recommender/clear                             │
│  GET  /api/skill-recommender/status                            │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     CONTROLLER LAYER                            │
│            (skillRecommenderController.js)                      │
│                                                                 │
│  • Validate request                                             │
│  • Manage conversation sessions                                 │
│  • Handle errors                                                │
│  • Format responses                                             │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    AGENTIC AI SERVICE                           │
│                  (geminiAIService.js)                           │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │            GOOGLE GEMINI 1.5 FLASH MODEL                  │ │
│  │                                                           │ │
│  │  • Natural Language Understanding                         │ │
│  │  • Intent Recognition                                     │ │
│  │  • Tool Selection (Autonomous)                            │ │
│  │  • Response Generation                                    │ │
│  │  • Context Management                                     │ │
│  └───────────────────────────────────────────────────────────┘ │
│                              ↓                                  │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │                   FUNCTION CALLING                        │ │
│  │              (Agentic Tool Selection)                     │ │
│  │                                                           │ │
│  │  AI Decides Which Tools to Call Based on Intent:         │ │
│  │                                                           │ │
│  │  ┌──────────────────────┐  ┌──────────────────────┐     │ │
│  │  │ searchUsersBySkills  │  │ analyzeUserProfile   │     │ │
│  │  └──────────────────────┘  └──────────────────────┘     │ │
│  │  ┌──────────────────────┐  ┌──────────────────────┐     │ │
│  │  │getSkillComplementar. │  │recommendLearningPath │     │ │
│  │  └──────────────────────┘  └──────────────────────┘     │ │
│  └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                               │
│                    (MongoDB Database)                           │
│                                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐           │
│  │    Users    │  │  Sessions   │  │ Connections │           │
│  │             │  │             │  │             │           │
│  │ • skills    │  │ • user      │  │ • users     │           │
│  │ • rating    │  │ • peer      │  │ • status    │           │
│  │ • bio       │  │ • skills    │  │ • created   │           │
│  │ • avatar    │  │ • date      │  │             │           │
│  └─────────────┘  └─────────────┘  └─────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 Conversation Flow

```
User Types Message
       ↓
[1] Frontend sends POST to /api/skill-recommender/chat
       ↓
[2] Controller validates & forwards to AI Service
       ↓
[3] Gemini AI analyzes message intent
       ↓
[4] AI decides which tools to use (Agentic Decision)
       ↓
[5] Execute Function Calls (1-4 in parallel)
       │
       ├─→ searchUsersBySkills(skills: ["React", "JavaScript"])
       │        ↓
       │   MongoDB Query → Returns 5 users
       │
       ├─→ analyzeUserProfile(userId: "abc123")
       │        ↓
       │   Get user data & session history
       │
       ├─→ getSkillComplementarity(userSkills, peerSkills)
       │        ↓
       │   Calculate match scores
       │
       └─→ recommendLearningPath(current, target)
                ↓
           Generate roadmap
       ↓
[6] AI receives all function results
       ↓
[7] AI synthesizes data into natural response
       ↓
[8] Response sent back to frontend
       ↓
[9] User sees personalized recommendation
```

## 🤖 Agentic Decision Making

```
User: "I want to learn React"

┌─────────────────────────────────────────┐
│    Gemini AI Internal Processing        │
├─────────────────────────────────────────┤
│                                         │
│ 1. Intent Recognition:                  │
│    → User wants to learn React          │
│    → Needs peer recommendations         │
│                                         │
│ 2. Tool Selection (Autonomous):         │
│    ✓ analyzeUserProfile                 │
│      (understand current level)         │
│    ✓ searchUsersBySkills                │
│      (find React experts)               │
│    ✓ getSkillComplementarity            │
│      (rank matches)                     │
│    ✗ recommendLearningPath              │
│      (not needed for simple search)     │
│                                         │
│ 3. Execute Tools in Parallel            │
│                                         │
│ 4. Synthesize Results:                  │
│    → Found 5 React experts              │
│    → User is beginner level             │
│    → Rank by rating & complementarity   │
│                                         │
│ 5. Generate Natural Response            │
└─────────────────────────────────────────┘

Response: "Great! I found 5 React experts perfect
for your beginner level. Here are my top 3 picks..."
```

## 📊 Data Flow for Function Calls

```
┌──────────────────────────────────────────────────────────┐
│              searchUsersBySkills()                       │
├──────────────────────────────────────────────────────────┤
│ Input:  { skills: ["React", "JavaScript"], limit: 5 }   │
│    ↓                                                     │
│ MongoDB Query:                                           │
│    User.find({ skills: { $in: [...] } }).limit(5)       │
│    ↓                                                     │
│ Output: [                                                │
│   { name: "Sarah", skills: [...], rating: 4.8 },        │
│   { name: "Mike", skills: [...], rating: 4.9 },         │
│   ...                                                    │
│ ]                                                        │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│              analyzeUserProfile()                        │
├──────────────────────────────────────────────────────────┤
│ Input:  { userId: "507f1f77bcf86cd799439011" }          │
│    ↓                                                     │
│ MongoDB Queries:                                         │
│    1. User.findById(userId)                              │
│    2. Session.find({ user: userId }).limit(10)           │
│    ↓                                                     │
│ Output: {                                                │
│   currentSkills: ["JavaScript", "HTML", "CSS"],         │
│   experience: "beginner",                                │
│   learningGoals: ["React", "Node.js"],                  │
│   recentSessions: 3                                      │
│ }                                                        │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│           getSkillComplementarity()                      │
├──────────────────────────────────────────────────────────┤
│ Input: {                                                 │
│   userSkills: ["JavaScript", "HTML"],                   │
│   learningGoals: ["React", "Node.js"],                  │
│   peerSkills: ["React", "Redux", "JavaScript"]          │
│ }                                                        │
│    ↓                                                     │
│ Calculation:                                             │
│    matchedGoals = ["React"] (1 of 2)                    │
│    coverageScore = 50%                                   │
│    complementarySkills = ["React", "Redux"]             │
│    ↓                                                     │
│ Output: {                                                │
│   coverageScore: 50,                                     │
│   matchedGoals: ["React"],                              │
│   complementarySkills: ["React", "Redux"],              │
│   recommendation: "recommended"                          │
│ }                                                        │
└──────────────────────────────────────────────────────────┘
```

## 🔐 Security Flow

```
┌──────────────┐
│    User      │
└──────┬───────┘
       │
       │ 1. Login
       ↓
┌──────────────┐
│     JWT      │ ← Stored in localStorage
└──────┬───────┘
       │
       │ 2. Request with Token
       ↓
┌──────────────┐
│   Protect    │ ← Middleware verifies JWT
│  Middleware  │
└──────┬───────┘
       │
       │ 3. Token Valid?
       ↓
┌──────────────┐
│ Controller   │ ← req.user populated
└──────┬───────┘
       │
       │ 4. Access Gemini API
       ↓
┌──────────────┐
│ Gemini API   │ ← API key from .env
└──────────────┘
```

## 📦 Module Dependencies

```
Frontend:
  SkillRecommender.jsx
    ├── useAuth (AuthContext)
    ├── api (axios wrapper)
    └── SkillRecommender.css

Backend:
  server.js
    └── routes/skillRecommender.js
         └── controllers/skillRecommenderController.js
              └── services/geminiAIService.js
                   ├── @google/generative-ai
                   ├── models/User.js
                   └── models/Session.js
```

## 🎯 Key Design Patterns

### 1. Agentic Pattern
- AI decides which tools to use autonomously
- Multi-step reasoning
- Parallel function execution

### 2. MVC Pattern
- Model: MongoDB schemas
- View: React components
- Controller: Express controllers

### 3. Service Layer Pattern
- Business logic in services
- Controllers handle HTTP
- Services handle AI logic

### 4. Function Calling Pattern
- Tools defined as JSON schemas
- AI selects tools dynamically
- Results fed back to AI

---

**Understanding the architecture helps extend and maintain the system!**
