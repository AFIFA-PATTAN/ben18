const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const skillRecommenderController = require('../controllers/skillRecommenderController');

// POST /api/skill-recommender/chat - Get AI recommendations
router.post('/chat', protect, skillRecommenderController.getRecommendations);

// POST /api/skill-recommender/clear - Clear conversation history
router.post('/clear', protect, skillRecommenderController.clearConversation);

// GET /api/skill-recommender/status - Get conversation status
router.get('/status', protect, skillRecommenderController.getConversationStatus);

module.exports = router;
