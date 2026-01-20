const { getSkillRecommendations } = require('../services/geminiAIService');

// Store conversation sessions (in production, use Redis or database)
const conversationSessions = new Map();

// Get AI skill recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Get or create conversation session
    let sessionHistory = conversationSessions.get(userId) || [];

    // Get AI response with agentic capabilities
    const aiResponse = await getSkillRecommendations(message, userId, sessionHistory);

    if (!aiResponse.success) {
      console.error('AI Response Error:', aiResponse.error);
      return res.status(500).json({
        success: false,
        message: 'Failed to get AI recommendations',
        error: aiResponse.error
      });
    }

    // Update conversation history
    if (aiResponse.conversationHistory) {
      conversationSessions.set(userId, aiResponse.conversationHistory);
    }

    // Return response with function call details for transparency
    res.json({
      success: true,
      response: aiResponse.response,
      functionCalls: aiResponse.functionCalls,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Skill Recommender Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing recommendation request',
      error: error.message
    });
  }
};

// Clear conversation history
exports.clearConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    conversationSessions.delete(userId);

    res.json({
      success: true,
      message: 'Conversation history cleared'
    });
  } catch (error) {
    console.error('Clear Conversation Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing conversation',
      error: error.message
    });
  }
};

// Get conversation status
exports.getConversationStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const hasHistory = conversationSessions.has(userId);
    const messageCount = hasHistory ? conversationSessions.get(userId).length : 0;

    res.json({
      success: true,
      hasHistory,
      messageCount
    });
  } catch (error) {
    console.error('Conversation Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting conversation status',
      error: error.message
    });
  }
};
