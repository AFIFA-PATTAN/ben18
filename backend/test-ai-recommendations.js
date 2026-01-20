const mongoose = require('mongoose');
require('dotenv').config();

// Import the mock AI service
const mockAI = require('./services/mockAIService');

const MONGODB_URI = process.env.MONGODB_URI;

async function testAIRecommendations() {
  try {
    console.log('🚀 Testing AI Peer Recommendations\n');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Test 1: JavaScript query
    console.log('═══════════════════════════════════════════════════════');
    console.log('Test 1: "I want to learn JavaScript"');
    console.log('═══════════════════════════════════════════════════════\n');
    
    const response1 = await mockAI.getMockRecommendation('I want to learn JavaScript', 'test-user-1');
    console.log(response1.recommendation);
    console.log('\n');

    // Test 2: React query
    console.log('═══════════════════════════════════════════════════════');
    console.log('Test 2: "Help me with React"');
    console.log('═══════════════════════════════════════════════════════\n');
    
    const response2 = await mockAI.getMockRecommendation('Help me with React', 'test-user-2');
    console.log(response2.recommendation);
    console.log('\n');

    // Test 3: Python query
    console.log('═══════════════════════════════════════════════════════');
    console.log('Test 3: "I want to learn Python"');
    console.log('═══════════════════════════════════════════════════════\n');
    
    const response3 = await mockAI.getMockRecommendation('I want to learn Python', 'test-user-3');
    console.log(response3.recommendation);
    console.log('\n');

    // Test 4: General programming query
    console.log('═══════════════════════════════════════════════════════');
    console.log('Test 4: "I want to become a developer"');
    console.log('═══════════════════════════════════════════════════════\n');
    
    const response4 = await mockAI.getMockRecommendation('I want to become a developer', 'test-user-4');
    console.log(response4.recommendation);
    console.log('\n');

    await mongoose.disconnect();
    console.log('✅ All tests complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testAIRecommendations();
