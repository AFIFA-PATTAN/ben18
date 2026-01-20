const { GoogleGenerativeAI } = require('@google/generative-ai');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupGeminiAPI() {
  console.log('\n🔧 Gemini API Key Setup Wizard\n');
  console.log('This will help you configure your Gemini AI API key.\n');
  
  console.log('📋 Step 1: Get Your API Key');
  console.log('   Visit: https://aistudio.google.com/app/apikey');
  console.log('   Click "Create API Key" and copy it\n');
  
  const apiKey = await question('Paste your Gemini API key here: ');
  
  if (!apiKey || apiKey.trim().length < 20) {
    console.log('\n❌ Invalid API key format. Please try again.\n');
    rl.close();
    return;
  }
  
  console.log('\n🧪 Testing your API key...\n');
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey.trim());
    
    // Try gemini-1.5-flash first (most common)
    const modelsToTry = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
    let workingModel = null;
    
    for (const modelName of modelsToTry) {
      try {
        console.log(`   Testing ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say hello');
        const response = await result.response;
        await response.text();
        
        console.log(`   ✅ ${modelName} works!\n`);
        workingModel = modelName;
        break;
      } catch (error) {
        console.log(`   ❌ ${modelName} failed`);
      }
    }
    
    if (!workingModel) {
      console.log('\n❌ API key doesn\'t work with any Gemini models.');
      console.log('💡 Make sure you got the key from: https://aistudio.google.com/app/apikey\n');
      rl.close();
      return;
    }
    
    console.log('✅ API key is valid!\n');
    
    // Update .env file
    console.log('📝 Updating .env file...\n');
    
    const envPath = path.join(__dirname, '.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    // Replace API key
    envContent = envContent.replace(
      /GEMINI_API_KEY=.*/,
      `GEMINI_API_KEY=${apiKey.trim()}`
    );
    
    // Set USE_MOCK_AI to false
    envContent = envContent.replace(
      /USE_MOCK_AI=.*/,
      'USE_MOCK_AI=false'
    );
    
    fs.writeFileSync(envPath, envContent);
    
    console.log('✅ .env file updated successfully!\n');
    console.log('📊 Configuration:');
    console.log(`   API Key: ${apiKey.substring(0, 10)}...`);
    console.log(`   Model: ${workingModel}`);
    console.log('   Mock AI: Disabled\n');
    
    console.log('🎉 Setup Complete!\n');
    console.log('Next steps:');
    console.log('1. Restart your backend server (Ctrl+C then npm start)');
    console.log('2. Go to AI Match page in your app');
    console.log('3. Try asking: "I want to learn React"\n');
    console.log('Your AI will now use real Gemini AI! 🚀\n');
    
  } catch (error) {
    console.log('\n❌ Error:', error.message);
    console.log('💡 Please check your API key and try again.\n');
  }
  
  rl.close();
}

setupGeminiAPI();
