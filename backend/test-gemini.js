// Test Gemini AI API Connection
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiAPI() {
  console.log('Testing Gemini API Configuration...\n');
  
  // Check if API key exists
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY is not set in .env file');
    return;
  }
  
  console.log('✅ API Key found in environment');
  console.log(`API Key: ${process.env.GEMINI_API_KEY.substring(0, 10)}...`);
  
  try {
    // Initialize Gemini AI
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ GoogleGenerativeAI initialized');
    
    // Try to get the model - use gemini-pro which is stable
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    console.log('✅ Model retrieved successfully (gemini-pro)');
    
    // Try a simple generation
    console.log('\n🧪 Testing simple text generation...');
    const result = await model.generateContent('Say hello in one sentence.');
    const response = result.response;
    const text = response.text();
    
    console.log('✅ Generation successful!');
    console.log(`Response: ${text}`);
    console.log('\n✨ Gemini AI is working correctly!');
    
  } catch (error) {
    console.error('\n❌ Error testing Gemini AI:');
    console.error('Error Type:', error.name);
    console.error('Error Message:', error.message);
    
    if (error.message.includes('API key')) {
      console.error('\n💡 Suggestion: Check if your API key is valid at https://aistudio.google.com/');
    } else if (error.message.includes('quota') || error.message.includes('limit')) {
      console.error('\n💡 Suggestion: You may have exceeded the API quota. Check your usage at Google AI Studio.');
    } else if (error.message.includes('400')) {
      console.error('\n💡 Suggestion: Invalid API request. The API key might be for a different Google service.');
    } else if (error.message.includes('403')) {
      console.error('\n💡 Suggestion: API key does not have permission. Enable Generative Language API in Google Cloud Console.');
    } else if (error.message.includes('404') && error.message.includes('model')) {
      console.error('\n💡 Suggestion: The model name might be incorrect or not available with your API key.');
    }
    
    console.error('\nFull Error:', error);
  }
}

testGeminiAPI();
