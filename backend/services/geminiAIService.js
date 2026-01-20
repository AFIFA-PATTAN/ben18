const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const Session = require('../models/Session');
const { getMockRecommendation } = require('./mockAIService');

// Check if we should use mock mode
const USE_MOCK_AI = process.env.USE_MOCK_AI === 'true' || !process.env.GEMINI_API_KEY;

if (USE_MOCK_AI) {
  console.warn('⚠️  Running in MOCK AI MODE - No real Gemini API calls will be made');
  console.warn('💡 To enable real AI: Add GEMINI_API_KEY to .env file');
  console.warn('📚 See AI_API_KEY_FIX.md for instructions');
}

// Initialize Gemini AI (only if not in mock mode)
const genAI = !USE_MOCK_AI ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Define function declarations for agentic AI capabilities
const functionDeclarations = [
  {
    name: 'searchUsersBySkills',
    description: 'Search for users in the database who have specific skills that match the learning needs. Returns users with their skills, experience, and availability.',
    parameters: {
      type: 'object',
      properties: {
        skills: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of skills to search for (e.g., ["JavaScript", "React", "Node.js"])'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of users to return (default: 5)'
        }
      },
      required: ['skills']
    }
  },
  {
    name: 'analyzeUserProfile',
    description: 'Analyze a user\'s profile to understand their current skills, learning goals, and experience level.',
    parameters: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'The ID of the user to analyze'
        }
      },
      required: ['userId']
    }
  },
  {
    name: 'getSkillComplementarity',
    description: 'Calculate how well a potential peer\'s skills complement the user\'s learning needs based on skill gaps and experience levels.',
    parameters: {
      type: 'object',
      properties: {
        userSkills: {
          type: 'array',
          items: { type: 'string' },
          description: 'Current user\'s skills'
        },
        learningGoals: {
          type: 'array',
          items: { type: 'string' },
          description: 'Skills the user wants to learn'
        },
        peerSkills: {
          type: 'array',
          items: { type: 'string' },
          description: 'Potential peer\'s skills'
        }
      },
      required: ['userSkills', 'learningGoals', 'peerSkills']
    }
  },
  {
    name: 'recommendLearningPath',
    description: 'Generate a personalized learning path based on user\'s current skills and goals, suggesting which peers to connect with in what order.',
    parameters: {
      type: 'object',
      properties: {
        currentSkills: {
          type: 'array',
          items: { type: 'string' },
          description: 'User\'s current skills'
        },
        targetSkills: {
          type: 'array',
          items: { type: 'string' },
          description: 'Skills user wants to achieve'
        }
      },
      required: ['currentSkills', 'targetSkills']
    }
  }
];

// Function implementations
async function searchUsersBySkills({ skills, limit = 5 }) {
  try {
    // Case-insensitive regex search for better matching
    const skillRegexes = skills.map(skill => new RegExp(skill, 'i'));
    
    const users = await User.find({
      skills: { $in: skillRegexes }
    })
    .select('name email skills bio experience rating reviewCount avatar role')
    .sort({ rating: -1, reviewCount: -1 }) // Prioritize highly-rated users
    .limit(limit)
    .lean();

    return {
      success: true,
      count: users.length,
      users: users.map(user => ({
        id: user._id,
        name: user.name,
        email: user.email,
        skills: user.skills || [],
        bio: user.bio || 'No bio provided',
        experience: user.experience || 'Not specified',
        rating: user.rating || 4.5,
        reviewCount: user.reviewCount || 0,
        avatar: user.avatar || 'default-avatar.png',
        role: user.role || 'learner'
      })),
      searchedSkills: skills
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function analyzeUserProfile({ userId }) {
  try {
    const user = await User.findById(userId)
      .select('name skills bio experience learningGoals interests')
      .lean();

    if (!user) {
      return {
        success: false,
        error: 'User not found'
      };
    }

    // Get user's session history to understand learning patterns
    const sessions = await Session.find({
      $or: [{ user: userId }, { peer: userId }]
    })
    .populate('user peer', 'skills')
    .limit(10)
    .lean();

    return {
      success: true,
      profile: {
        name: user.name,
        currentSkills: user.skills || [],
        experience: user.experience || 'beginner',
        learningGoals: user.learningGoals || [],
        interests: user.interests || [],
        bio: user.bio || '',
        recentSessions: sessions.length,
        skillsLearned: extractSkillsFromSessions(sessions, userId)
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

function extractSkillsFromSessions(sessions, userId) {
  const skillsLearned = new Set();
  sessions.forEach(session => {
    const peer = session.user._id.toString() === userId ? session.peer : session.user;
    if (peer && peer.skills) {
      peer.skills.forEach(skill => skillsLearned.add(skill));
    }
  });
  return Array.from(skillsLearned);
}

async function getSkillComplementarity({ userSkills, learningGoals, peerSkills }) {
  try {
    // Calculate how many learning goals the peer can fulfill
    const matchedGoals = learningGoals.filter(goal => 
      peerSkills.some(skill => skill.toLowerCase().includes(goal.toLowerCase()))
    );

    // Calculate skill gap coverage
    const coverageScore = learningGoals.length > 0 
      ? (matchedGoals.length / learningGoals.length) * 100 
      : 0;

    // Find complementary skills (peer has what user wants to learn)
    const complementarySkills = peerSkills.filter(skill => 
      !userSkills.includes(skill) && learningGoals.includes(skill)
    );

    return {
      success: true,
      analysis: {
        coverageScore: Math.round(coverageScore),
        matchedGoals,
        complementarySkills,
        recommendation: coverageScore > 70 ? 'highly_recommended' :
                       coverageScore > 40 ? 'recommended' :
                       'somewhat_relevant'
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

async function recommendLearningPath({ currentSkills, targetSkills }) {
  try {
    // Find prerequisite relationships between skills
    const skillGaps = targetSkills.filter(skill => !currentSkills.includes(skill));
    
    // Create a learning path based on skill dependencies
    const learningPath = {
      immediate: [], // Skills to learn first
      intermediate: [], // Skills requiring foundation
      advanced: [] // Advanced skills requiring multiple prerequisites
    };

    // Simple categorization (can be enhanced with ML/knowledge graph)
    skillGaps.forEach(skill => {
      const skillLower = skill.toLowerCase();
      if (skillLower.includes('advanced') || skillLower.includes('expert')) {
        learningPath.advanced.push(skill);
      } else if (skillLower.includes('intermediate') || currentSkills.length > 5) {
        learningPath.intermediate.push(skill);
      } else {
        learningPath.immediate.push(skill);
      }
    });

    return {
      success: true,
      path: learningPath,
      estimatedTimeMonths: Math.ceil(skillGaps.length * 1.5),
      recommendations: [
        `Start with ${learningPath.immediate.length} foundational skills`,
        `Progress to ${learningPath.intermediate.length} intermediate topics`,
        `Master ${learningPath.advanced.length} advanced concepts`
      ]
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// Function call router
async function executeFunction(functionCall) {
  const { name, args } = functionCall;
  
  switch (name) {
    case 'searchUsersBySkills':
      return await searchUsersBySkills(args);
    case 'analyzeUserProfile':
      return await analyzeUserProfile(args);
    case 'getSkillComplementarity':
      return await getSkillComplementarity(args);
    case 'recommendLearningPath':
      return await recommendLearningPath(args);
    default:
      return {
        success: false,
        error: `Unknown function: ${name}`
      };
  }
}

// Main agentic AI function
async function getSkillRecommendations(userMessage, userId, conversationHistory = []) {
  try {
    // Use mock AI if enabled or if API key is not available
    if (USE_MOCK_AI) {
      console.log('Using mock AI response for:', userMessage);
      return await getMockRecommendation(userMessage, userId);
    }

    // Initialize the model with function calling
    // Using gemini-1.5-flash as it's the stable model with function calling support
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      tools: [{ functionDeclarations }]
    });

    // Build conversation context
    const systemPrompt = `You are an intelligent skill-matching AI assistant for a peer-to-peer learning platform. Your role is to:

1. Understand users' learning needs, goals, and current skill levels
2. Analyze their profile and learning history
3. Search for the perfect peer matches who can help them learn
4. Provide personalized, actionable recommendations
5. Echo back their needs to ensure understanding before making suggestions

IMPORTANT FORMATTING RULES:
- Use markdown-style formatting in ALL responses
- Start with a main title using # (e.g., "# 🚀 React Learning Path")
- Use ## for section headers (e.g., "## 🎯 Analysis")
- Use ### for subsections and mentor names (e.g., "### 🥇 John Doe")
- Use **bold** for emphasis (e.g., "**Experience:** 5 years")
- Use - for bullet points
- Use --- for horizontal dividers between sections
- Include relevant emojis (🎯 🚀 👥 📚 💡 ✅ 🌱 🌿 🌳 ⭐ 🔷 📊 💼 🗺️ 🥇 🥈 🥉)
- Structure every response with clear sections separated by ---
- Always use searchUsersBySkills to find REAL mentors from the database

MENTOR PROFILE FORMATTING:
When presenting mentors from searchUsersBySkills, use this format:

### 🥇 [Mentor Name]
- **Skills:** [List their skills]
- **Rating:** ⭐⭐⭐⭐⭐ [rating]/5.0 ([reviewCount] reviews)
- **Experience:** [Their experience]
- **Bio:** [Their bio]

RESPONSE STRUCTURE TEMPLATE:
# 🎯 [Main Title with Emoji]

## [Section Name]
Content here...

---

## 👥 Recommended Mentors

### 🥇 [First Mentor]
- **Skills:** skill1, skill2, skill3
- **Rating:** ⭐⭐⭐⭐⭐ 4.8/5.0
- **Bio:** Brief description

### 🥈 [Second Mentor]
- **Skills:** skill1, skill2, skill3
- **Rating:** ⭐⭐⭐⭐ 4.5/5.0
- **Bio:** Brief description

---

## 💡 Next Steps
1. First action
2. Second action

Be conversational, empathetic, and proactive. Use the available functions to:
- Analyze user profiles
- Search for skilled peers
- Calculate skill complementarity
- Generate personalized learning paths

Always explain your reasoning and help users understand why specific peers are good matches. Format ALL responses with markdown and emojis for visual appeal.`;

    // Build chat history
    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemPrompt }]
        },
        {
          role: 'model',
          parts: [{ text: 'I understand. I\'m ready to help users find their perfect learning peers by analyzing their needs and matching them with the best skill partners. I\'ll use my tools to search the database, analyze profiles, and provide personalized recommendations.' }]
        },
        ...conversationHistory
      ]
    });

    // Send user message with context
    const userContext = `User ID: ${userId}\nUser Message: ${userMessage}`;
    let result = await chat.sendMessage(userContext);
    let response = result.response;

    // Handle function calls (agentic behavior)
    const functionCalls = [];
    while (response.functionCalls() && response.functionCalls().length > 0) {
      const calls = response.functionCalls();
      
      // Execute all function calls
      const functionResponses = await Promise.all(
        calls.map(async (call) => {
          console.log(`Executing function: ${call.name}`, call.args);
          const functionResult = await executeFunction(call);
          functionCalls.push({
            name: call.name,
            args: call.args,
            result: functionResult
          });
          
          return {
            functionResponse: {
              name: call.name,
              response: functionResult
            }
          };
        })
      );

      // Send function responses back to the model
      result = await chat.sendMessage(functionResponses);
      response = result.response;
    }

    // Get final text response
    const text = response.text();

    return {
      success: true,
      response: text,
      functionCalls,
      conversationHistory: await chat.getHistory()
    };
  } catch (error) {
    console.error('Gemini AI Error Details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    
    // Provide specific error messages based on error type
    let userMessage = 'I apologize, but I encountered an error processing your request.';
    
    if (error.message.includes('API key')) {
      userMessage = 'AI service is not properly configured. Please contact support.';
    } else if (error.message.includes('quota') || error.message.includes('limit')) {
      userMessage = 'AI service has reached its usage limit. Please try again later.';
    } else if (error.message.includes('network') || error.message.includes('fetch')) {
      userMessage = 'Unable to connect to AI service. Please check your internet connection.';
    }
    
    return {
      success: false,
      error: error.message,
      errorType: error.name,
      response: userMessage
    };
  }
}

module.exports = {
  getSkillRecommendations,
  searchUsersBySkills,
  analyzeUserProfile,
  getSkillComplementarity,
  recommendLearningPath
};
