const mongoose = require('mongoose');
const User = require('./models/User');

const MONGODB_URI = 'mongodb+srv://Hari:Harshi@cluster0.8dj631s.mongodb.net/greymatter?retryWrites=true&w=majority&appName=Cluster0';

async function testSkillSearch() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Test 1: Case-sensitive search (OLD WAY - won't work)
    console.log('Test 1: Case-sensitive search for "Javascript"');
    const test1 = await User.find({
      skills: { $in: ['Javascript'] }
    }).select('name skills').lean();
    console.log(`Found ${test1.length} users:`, test1.map(u => ({ name: u.name, skills: u.skills })));
    console.log('');

    // Test 2: Case-sensitive search for "JavaScript" (capital S)
    console.log('Test 2: Case-sensitive search for "JavaScript"');
    const test2 = await User.find({
      skills: { $in: ['JavaScript'] }
    }).select('name skills').lean();
    console.log(`Found ${test2.length} users:`, test2.map(u => ({ name: u.name, skills: u.skills })));
    console.log('');

    // Test 3: Case-INSENSITIVE search (NEW WAY - should work!)
    console.log('Test 3: Case-INSENSITIVE search for "javascript"');
    const test3 = await User.find({
      skills: { $in: [/javascript/i] }
    }).select('name skills').lean();
    console.log(`Found ${test3.length} users:`, test3.map(u => ({ name: u.name, skills: u.skills })));
    console.log('');

    // Test 4: Case-INSENSITIVE search for "python"
    console.log('Test 4: Case-INSENSITIVE search for "python"');
    const test4 = await User.find({
      skills: { $in: [/python/i] }
    }).select('name skills').lean();
    console.log(`Found ${test4.length} users:`, test4.map(u => ({ name: u.name, skills: u.skills })));
    console.log('');

    // Test 5: Multiple skills with case-insensitive
    console.log('Test 5: Multiple skills - JavaScript, React, Python (case-insensitive)');
    const skills = ['JavaScript', 'React', 'Python'];
    const regexSkills = skills.map(skill => new RegExp(skill, 'i'));
    const test5 = await User.find({
      skills: { $in: regexSkills }
    }).select('name skills').lean();
    console.log(`Found ${test5.length} users:`, test5.map(u => ({ name: u.name, skills: u.skills })));
    console.log('');

    await mongoose.disconnect();
    console.log('✅ Test complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testSkillSearch();
