const mongoose = require('mongoose');
const User = require('./models/User');

const MONGODB_URI = 'mongodb+srv://Hari:Harshi@cluster0.8dj631s.mongodb.net/greymatter?retryWrites=true&w=majority&appName=Cluster0';

async function checkUsers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const users = await User.find()
      .select('name email skills bio experience rating reviewCount')
      .lean();

    console.log(`📊 Total users in database: ${users.length}\n`);

    const usersWithSkills = users.filter(u => u.skills && u.skills.length > 0);
    
    if (usersWithSkills.length > 0) {
      console.log(`✅ Users with skills defined: ${usersWithSkills.length}\n`);
      console.log('👥 Users and their skills:\n');
      
      usersWithSkills.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name || user.email}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Skills: ${user.skills.join(', ')}`);
        console.log(`   Bio: ${user.bio || 'Not set'}`);
        console.log(`   Experience: ${user.experience || 'Not set'}`);
        console.log(`   Rating: ${user.rating || 'No rating'} (${user.reviewCount || 0} reviews)`);
        console.log('');
      });
    } else {
      console.log('❌ No users have skills defined in their profiles!\n');
      console.log('📝 To fix this, users need to:');
      console.log('   1. Go to their Profile page');
      console.log('   2. Add skills (e.g., React, JavaScript, Python, etc.)');
      console.log('   3. Save their profile\n');
      
      console.log('💡 Or add skills manually via MongoDB:\n');
      console.log('   Example users found:');
      users.slice(0, 5).forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.name || user.email} (${user.email})`);
      });
    }

    await mongoose.disconnect();
    console.log('\n✅ Database check complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkUsers();
