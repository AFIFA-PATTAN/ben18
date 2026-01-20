// Mock AI responses for testing when Gemini API is unavailable
const User = require('../models/User');

// Helper function to search for users by skills
async function searchUsersBySkills(skills, limit = 5) {
  try {
    // Case-insensitive search for better matching
    const regexSkills = skills.map(skill => new RegExp(skill, 'i'));
    
    const users = await User.find({
      skills: { $in: regexSkills }
    })
    .select('name email skills bio experience rating reviewCount avatar')
    .sort({ rating: -1, reviewCount: -1 }) // Sort by rating and review count
    .limit(limit)
    .lean();

    return users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      skills: user.skills || [],
      bio: user.bio || 'No bio available',
      experience: user.experience || 'Not specified',
      rating: user.rating || 4.5,
      reviewCount: user.reviewCount || 0,
      avatar: user.avatar || 'default-avatar.png'
    }));
  } catch (error) {
    console.error('Error searching users by skills:', error);
    return [];
  }
}

// Helper function to format user as mentor profile
function formatMentorProfile(user, rank) {
  const medals = ['🥇', '🥈', '🥉'];
  const medal = rank < 3 ? medals[rank] : '🔷';
  const stars = '⭐'.repeat(Math.floor(user.rating));
  
  return `### ${medal} ${user.name}
- **Experience:** ${user.experience || 'Multiple years of experience'}
- **Rating:** ${stars} ${user.rating}/5.0 ${user.reviewCount > 0 ? `(${user.reviewCount} reviews)` : ''}
- **Specialties:** ${user.skills.slice(0, 3).join(', ')}
- **Bio:** ${user.bio || 'Passionate about teaching and helping others learn'}`;
}

// Universal helper to generate peer suggestions section
async function generatePeerSuggestionsSection(skills, maxMentors = 3) {
  const mentors = await searchUsersBySkills(skills, 5);
  
  if (mentors.length > 0) {
    let section = `## 👥 Recommended Peers for ${skills.length > 1 ? 'These Skills' : 'This Skill'}\n\n`;
    section += `I found **${mentors.length} expert${mentors.length > 1 ? 's' : ''}** who can help with **${skills.join(', ')}**:\n\n`;
    
    mentors.slice(0, maxMentors).forEach((mentor, index) => {
      section += formatMentorProfile(mentor, index) + '\n\n';
    });
    
    if (mentors.length > maxMentors) {
      section += `*...and ${mentors.length - maxMentors} more expert${mentors.length - maxMentors > 1 ? 's' : ''} available!*\n\n`;
    }
    
    return { section, mentors: mentors.slice(0, maxMentors) };
  } else {
    return { 
      section: `## 👥 Building Our Community\n\nWe're currently expanding our network of **${skills.join(', ')}** experts. Be among the first to connect when new mentors join! In the meantime, explore our learning resources and connect with the community.\n\n`,
      mentors: []
    };
  }
}

async function getMockRecommendation(userMessage, userId) {
  try {
    // Simulate AI thinking
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const messageLower = userMessage.toLowerCase();
    let response = '';
    const functionCalls = [];
    
    let recommendedPeers = [];
    
    // Check what user is asking for
    if (messageLower.includes('react') || messageLower.includes('javascript') || messageLower.includes('web')) {
      // Search for real users with React skills
      const skills = ['React', 'JavaScript', 'Frontend', 'Web Development', 'HTML', 'CSS'];
      const peerData = await generatePeerSuggestionsSection(skills, 3);
      recommendedPeers = peerData.mentors;
      
      response = `# 🚀 React & Web Development Learning Path

## 🎯 Perfect Match Analysis

Great choice! React is one of the most in-demand skills right now. Let me find the perfect learning peers for you!

---

${peerData.section}---

## 📚 Your Personalized Learning Roadmap

### Phase 1: Foundations (1-2 months) 🌱
- ✅ JavaScript ES6+ fundamentals
- ✅ React basics & JSX
- ✅ Components & Props
- ✅ State & Event Handling

### Phase 2: Intermediate (2-3 months) 🌿
- ✅ React Hooks (useState, useEffect, useContext)
- ✅ Advanced State Management
- ✅ React Router for navigation
- ✅ API calls & data fetching

### Phase 3: Advanced (2-3 months) 🌳
- ✅ Performance optimization
- ✅ Custom Hooks creation
- ✅ Testing with Jest & React Testing Library
- ✅ Real-world project deployment

---

## 💡 Next Steps

1. **Connect** with recommended mentors
2. **Schedule** your first learning session
3. **Start** with Phase 1 foundations
4. **Build** projects as you learn!`;
      
      functionCalls.push({
        name: 'searchUsersBySkills',
        args: { skills: ['React', 'JavaScript'], limit: 5 },
        result: { success: true, users: [] }
      });
      
    } else if (messageLower.includes('python') || messageLower.includes('machine learning') || messageLower.includes('data')) {
      // Search for real users with Python/ML skills
      const skills = ['Python', 'Machine Learning', 'Data Science', 'Artificial Intelligence', 'TensorFlow', 'PyTorch', 'Data Analysis', 'Pandas', 'NumPy'];
      const peerData = await generatePeerSuggestionsSection(skills, 4);
      recommendedPeers = peerData.mentors;
      
      response = `# 🐍 Python & Machine Learning Journey

## 🎯 Career Path Analysis

Excellent choice! Python and ML are dominating the tech industry. Let's build your data science career!

---

${peerData.section}---

## 📊 Your Learning Roadmap

### Stage 1: Python Foundations (1 month) 🌟
- ✅ Variables, data types, operators
- ✅ Control flow (if/else, loops)
- ✅ Functions and modules
- ✅ Data structures (lists, dicts, sets)
- ✅ File handling and exceptions

**Mentor:** Python Expert | **Time:** 20 hours

### Stage 2: Data Science Toolkit (2 months) 📈
- ✅ NumPy for numerical computing
- ✅ Pandas for data manipulation
- ✅ Matplotlib & Seaborn for visualization
- ✅ SQL for database queries
- ✅ Real dataset projects

**Mentor:** Data Scientist | **Time:** 40 hours

### Stage 3: Machine Learning (3 months) 🤖
- ✅ ML fundamentals & algorithms
- ✅ Scikit-learn library mastery
- ✅ Supervised learning (regression, classification)
- ✅ Unsupervised learning (clustering, PCA)
- ✅ Model evaluation & optimization
- ✅ Kaggle competition projects

**Mentor:** ML Engineer | **Time:** 60 hours

---

## 🎓 Expected Outcomes

**After 6 months, you'll be able to:**
- 💼 Land entry-level Data Scientist roles
- 📊 Analyze complex datasets confidently
- 🤖 Build ML models from scratch
- 🏆 Compete in Kaggle competitions
- 💰 Average salary: $85,000 - $120,000

---

## 🚀 Ready to Start?

1. **Connect** with your matched mentors
2. **Schedule** your first Python session
3. **Join** our Python learning community
4. **Build** your portfolio as you learn!`;
      
      functionCalls.push({
        name: 'recommendLearningPath',
        args: { currentSkills: [], targetSkills: ['Python', 'Machine Learning'] },
        result: { success: true }
      });
      
    } else if (messageLower.includes('help') || messageLower.includes('learn') || messageLower.includes('start')) {
      response = `# 👋 Welcome to Your AI Learning Companion!

## 🤖 What I Can Do For You

I'm here to revolutionize your learning journey by connecting you with the perfect mentors and creating personalized learning paths!

---

## ✨ My Capabilities

### 🎯 Smart Mentor Matching
- Find experts in **any technology stack**
- Filter by ratings, experience, and availability
- Get personalized recommendations based on your level
- View detailed mentor profiles and success rates

### 📚 Personalized Learning Paths
- Custom roadmaps tailored to your goals
- Structured progression from beginner to expert
- Time estimates and milestone tracking
- Project-based learning recommendations

### 🔍 Skill Gap Analysis
- Identify what you need to learn
- Understand prerequisites and dependencies
- Get realistic timelines for skill mastery
- Compare yourself with industry standards

### 💼 Career Guidance
- Market demand insights
- Salary expectations by skill level
- Job role requirements analysis
- Industry trends and hot technologies

---

## 💬 Try Asking Me:

**For Web Development:**
- 🌐 "I want to learn React and become a frontend developer"
- 🔧 "Help me master full-stack JavaScript"
- 🎨 "Find CSS and design mentors for beginners"

**For Data Science:**
- 📊 "Help me become a data scientist"
- 🐍 "Find Python mentors for machine learning"
- 📈 "Create a roadmap for data analytics career"

**For Backend Development:**
- ⚙️ "What skills do I need for backend development?"
- 🗄️ "Find Node.js and database experts"
- 🔐 "Learn API development and security"

**For Mobile Development:**
- 📱 "I want to build mobile apps"
- ⚛️ "Learn React Native from scratch"
- 🍎 "Find iOS development mentors"

---

## 🚀 How to Get Started

**Step 1:** Tell me what you want to learn  
**Step 2:** I'll analyze and find the best matches  
**Step 3:** Review your personalized learning plan  
**Step 4:** Connect with mentors and start learning!

---

## 💡 Pro Tips

✅ Be specific about your goals  
✅ Mention your current experience level  
✅ Tell me your preferred learning pace  
✅ Ask about specific technologies or roles`;
      
    } else {
      // Extract skills from the message
      const detectedSkills = extractSkills(userMessage);
      
      // ALWAYS search for peers based on detected skills
      const peerData = await generatePeerSuggestionsSection(detectedSkills, 3);
      recommendedPeers = peerData.mentors;
      
      response = `# 🎯 Understanding Your Learning Goals

## 📝 Query Analysis

I've analyzed your request: **"${userMessage}"**

---

## 🔍 Detected Skills

${detectedSkills.map((skill, idx) => `${idx + 1}. **${skill}** 🎓`).join('\n')}

---

${peerData.section}---

## 💼 Recommended Experience Level

**Target:** Beginner to Intermediate  
**Duration:** 3-6 months of focused learning  
**Time Commitment:** 10-15 hours per week

---

## 🗺️ Your Next Steps

### Step 1: Goal Clarity 🎯
Define exactly what you want to achieve:
- Build specific projects?
- Get job-ready skills?
- Switch careers?
- Freelance opportunities?

### Step 2: Skill Mapping 🧭
I'll analyze:
- Prerequisites you need
- Learning sequence
- Time investment required
- Best resources and mentors

### Step 3: Mentor Matching 👥
Connect with experts who:
- Have real-world experience
- Match your learning style
- Are available in your timezone
- Have proven teaching success

### Step 4: Action Plan 📋
Get a structured timeline with:
- Weekly learning objectives
- Project milestones
- Progress checkpoints
- Community support

---

## 🤔 Help Me Understand Better

To give you the most personalized recommendations, please share:

**📊 Current Level:**
- Are you a complete beginner?
- Do you have some programming experience?
- Looking to advance existing skills?

**🎯 Main Goal:**
- Get a job in tech?
- Build your own projects?
- Freelance/startup ambitions?
- Career switch?

**💻 Specific Interests:**
- Frontend, backend, or full-stack?
- Mobile apps or web development?
- Data science or AI/ML?
- DevOps or cloud computing?

**⏰ Timeline:**
- When do you want to achieve your goal?
- How many hours can you commit weekly?

---

## 💬 Example Refined Questions

*"I'm a complete beginner who wants to become a frontend developer. I can study 15 hours/week and want to be job-ready in 6 months."*

*"I know Python basics and want to learn data science. Looking for mentors who can guide me through real projects."*`;
    }
    
    return {
      success: true,
      response,
      functionCalls,
      recommendedPeers,
      isMockMode: true
    };
    
  } catch (error) {
    console.error('Mock AI Error:', error);
    return {
      success: false,
      error: error.message,
      response: 'Sorry, I encountered an error in mock mode.'
    };
  }
}

function extractSkills(message) {
  const skills = [];
  const keywords = {
    // Frontend
    'react': 'React',
    'react native': 'React Native',
    'angular': 'Angular',
    'vue': 'Vue.js',
    'vue.js': 'Vue.js',
    'svelte': 'Svelte',
    'next.js': 'Next.js',
    'nextjs': 'Next.js',
    'nuxt': 'Nuxt.js',
    'javascript': 'JavaScript',
    'typescript': 'TypeScript',
    'html': 'HTML',
    'css': 'CSS',
    'sass': 'SASS',
    'scss': 'SCSS',
    'tailwind': 'Tailwind CSS',
    'bootstrap': 'Bootstrap',
    'jquery': 'jQuery',
    'webpack': 'Webpack',
    'vite': 'Vite',
    'frontend': 'Frontend Development',
    'ui': 'UI Development',
    'ux': 'UX Design',
    'web development': 'Web Development',
    'web design': 'Web Design',
    
    // Backend
    'node': 'Node.js',
    'node.js': 'Node.js',
    'nodejs': 'Node.js',
    'express': 'Express.js',
    'nestjs': 'NestJS',
    'django': 'Django',
    'flask': 'Flask',
    'fastapi': 'FastAPI',
    'spring': 'Spring Boot',
    'spring boot': 'Spring Boot',
    'php': 'PHP',
    'laravel': 'Laravel',
    'ruby': 'Ruby',
    'rails': 'Ruby on Rails',
    'asp.net': 'ASP.NET',
    '.net': '.NET',
    'backend': 'Backend Development',
    'api': 'API Development',
    'rest': 'REST API',
    'restful': 'RESTful API',
    'graphql': 'GraphQL',
    
    // Programming Languages
    'python': 'Python',
    'java': 'Java',
    'c++': 'C++',
    'cpp': 'C++',
    'c#': 'C#',
    'csharp': 'C#',
    'go': 'Go',
    'golang': 'Go',
    'rust': 'Rust',
    'swift': 'Swift',
    'kotlin': 'Kotlin',
    'dart': 'Dart',
    'scala': 'Scala',
    'r programming': 'R',
    
    // Mobile
    'mobile': 'Mobile Development',
    'ios': 'iOS Development',
    'android': 'Android Development',
    'flutter': 'Flutter',
    'react native': 'React Native',
    
    // Databases
    'sql': 'SQL',
    'mysql': 'MySQL',
    'postgresql': 'PostgreSQL',
    'postgres': 'PostgreSQL',
    'mongodb': 'MongoDB',
    'mongo': 'MongoDB',
    'redis': 'Redis',
    'firebase': 'Firebase',
    'dynamodb': 'DynamoDB',
    'oracle': 'Oracle Database',
    'database': 'Database Management',
    
    // DevOps & Cloud
    'devops': 'DevOps',
    'aws': 'AWS',
    'azure': 'Azure',
    'gcp': 'Google Cloud',
    'google cloud': 'Google Cloud',
    'docker': 'Docker',
    'kubernetes': 'Kubernetes',
    'k8s': 'Kubernetes',
    'jenkins': 'Jenkins',
    'ci/cd': 'CI/CD',
    'terraform': 'Terraform',
    'ansible': 'Ansible',
    'linux': 'Linux',
    'unix': 'Unix',
    
    // Data Science & AI
    'machine learning': 'Machine Learning',
    'deep learning': 'Deep Learning',
    'data science': 'Data Science',
    'data analysis': 'Data Analysis',
    'data analytics': 'Data Analytics',
    'artificial intelligence': 'Artificial Intelligence',
    'ai': 'Artificial Intelligence',
    'ml': 'Machine Learning',
    'nlp': 'Natural Language Processing',
    'computer vision': 'Computer Vision',
    'tensorflow': 'TensorFlow',
    'pytorch': 'PyTorch',
    'keras': 'Keras',
    'scikit': 'Scikit-learn',
    'pandas': 'Pandas',
    'numpy': 'NumPy',
    'matplotlib': 'Matplotlib',
    
    // Testing
    'testing': 'Software Testing',
    'jest': 'Jest',
    'mocha': 'Mocha',
    'cypress': 'Cypress',
    'selenium': 'Selenium',
    'unit testing': 'Unit Testing',
    'integration testing': 'Integration Testing',
    
    // Other
    'git': 'Git',
    'github': 'GitHub',
    'gitlab': 'GitLab',
    'agile': 'Agile',
    'scrum': 'Scrum',
    'blockchain': 'Blockchain',
    'web3': 'Web3',
    'solidity': 'Solidity',
    'cybersecurity': 'Cybersecurity',
    'security': 'Security',
    'game development': 'Game Development',
    'unity': 'Unity',
    'unreal': 'Unreal Engine'
  };
  
  const messageLower = message.toLowerCase();
  
  // Check for exact matches and partial matches
  for (const [key, skill] of Object.entries(keywords)) {
    if (messageLower.includes(key)) {
      if (!skills.includes(skill)) {
        skills.push(skill);
      }
    }
  }
  
  // If no skills detected, try to extract capitalized words as potential skills
  if (skills.length === 0) {
    const words = message.match(/\b[A-Z][a-z]+\b/g);
    if (words && words.length > 0) {
      skills.push(...words);
    }
  }
  
  return skills.length > 0 ? skills : ['General Programming'];
}

module.exports = {
  getMockRecommendation
};
