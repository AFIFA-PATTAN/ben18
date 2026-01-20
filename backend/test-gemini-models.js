const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGeminiAPI() {
  console.log('\n🧪 Testing Gemini API Configuration...\n');

  // Check if API key exists
  if (!process.env.GEMINI_API_KEY) {
    console.log('❌ No GEMINI_API_KEY found in environment');
    console.log('💡 Add your API key to the .env file');
    return;
  }

  console.log('✅ API Key found in environment');
  console.log('API Key:', process.env.GEMINI_API_KEY.substring(0, 10) + '...');

  try {
    // Initialize the API
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('✅ GoogleGenerativeAI initialized\n');

    // Try different models
    const modelsToTry = [
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro',
      'gemini-1.0-pro'
    ];

    console.log('🔍 Testing available models...\n');
    
    for (const modelName of modelsToTry) {
      try {
        console.log(`Testing model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        const result = await model.generateContent('Say "Hello, I am working!" in one sentence.');
        const response = await result.response;
        const text = response.text();
        
        console.log(`✅ ${modelName} is WORKING!`);
        console.log(`Response: ${text}\n`);
        
        // If we found a working model, stop here
        console.log(`\n🎉 Success! Use model: "${modelName}"\n`);
        return modelName;
        
      } catch (error) {
        console.log(`❌ ${modelName} failed: ${error.message}\n`);
      }
    }

    console.log('\n❌ None of the tested models are working with this API key');
    console.log('\n💡 Possible solutions:');
    console.log('1. Get a new API key from: https://aistudio.google.com/app/apikey');
    console.log('2. Make sure you\'re using a Gemini AI API key (not Google Maps or other services)');
    console.log('3. Check if your API key has billing enabled (some features require it)');
    console.log('4. Verify the API key hasn\'t expired\n');

  } catch (error) {
    console.log('\n❌ Error testing Gemini AI:');
    console.log('Error Type:', error.constructor.name);
    console.log('Error Message:', error.message);
    console.log('\n💡 Suggestion: The API key might be invalid or for a different Google service.');
    console.log('Get a Gemini AI API key from: https://aistudio.google.com/app/apikey\n');
  }
}

testGeminiAPI();
