// List available Gemini models
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  console.log('Listing available Gemini models...\n');
  
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY is not set');
    return;
  }
  
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Try to list models
    const models = await genAI.listModels();
    
    console.log('✅ Available models:');
    models.forEach((model, index) => {
      console.log(`\n${index + 1}. ${model.name}`);
      console.log(`   Display Name: ${model.displayName}`);
      console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
    });
    
  } catch (error) {
    console.error('\n❌ Error listing models:');
    console.error('Message:', error.message);
    console.log('\n💡 This API key may not be valid for Gemini AI.');
    console.log('💡 Please verify your API key at: https://aistudio.google.com/app/apikey');
    console.log('💡 Make sure you\'re using a Gemini API key, not a different Google service key.');
  }
}

listModels();
