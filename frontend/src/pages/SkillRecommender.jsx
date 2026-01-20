import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import './SkillRecommender.css';

// Simple markdown-like parser for formatting AI responses
const parseMarkdown = (text) => {
  if (!text) return text;
  
  // Split by lines to process
  const lines = text.split('\n');
  let result = [];
  let inList = false;
  
  lines.forEach((line, index) => {
    // Handle headers
    if (line.startsWith('# ')) {
      result.push(<h1 key={index}>{line.substring(2)}</h1>);
    } else if (line.startsWith('## ')) {
      result.push(<h2 key={index}>{line.substring(3)}</h2>);
    } else if (line.startsWith('### ')) {
      result.push(<h3 key={index}>{line.substring(4)}</h3>);
    } else if (line.startsWith('#### ')) {
      result.push(<h4 key={index}>{line.substring(5)}</h4>);
    }
    // Handle horizontal rules
    else if (line.trim() === '---') {
      result.push(<hr key={index} />);
      inList = false;
    }
    // Handle list items
    else if (line.match(/^[•\-\*]\s/) || line.match(/^\d+\.\s/)) {
      const content = line.replace(/^[•\-\*]\s/, '').replace(/^\d+\.\s/, '');
      if (!inList) {
        inList = true;
        result.push(<ul key={`ul-${index}`} style={{ marginTop: '8px' }}><li>{formatInlineMarkdown(content)}</li></ul>);
      } else {
        // Add to the last ul
        const lastUl = result[result.length - 1];
        if (lastUl && lastUl.type === 'ul') {
          result[result.length - 1] = (
            <ul key={lastUl.key} style={{ marginTop: '8px' }}>
              {lastUl.props.children}
              <li key={index}>{formatInlineMarkdown(content)}</li>
            </ul>
          );
        }
      }
    }
    // Handle regular lines
    else if (line.trim()) {
      inList = false;
      result.push(<p key={index}>{formatInlineMarkdown(line)}</p>);
    }
    // Handle empty lines
    else {
      inList = false;
      result.push(<br key={index} />);
    }
  });
  
  return result;
};

// Format inline markdown (bold, italic, inline code)
const formatInlineMarkdown = (text) => {
  if (!text) return text;
  
  const parts = [];
  let currentText = text;
  let key = 0;
  
  // Handle bold **text**
  const boldRegex = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;
  
  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    parts.push(<strong key={`bold-${key++}`}>{match[1]}</strong>);
    lastIndex = match.index + match[0].length;
  }
  
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }
  
  return parts.length > 0 ? parts : text;
};

// Component to render peer profile cards
const PeerCard = ({ peer, rank }) => {
  const medals = ['🥇', '🥈', '🥉'];
  const medal = rank < 3 ? medals[rank] : '🔷';
  const stars = '⭐'.repeat(Math.floor(peer.rating || 4.5));
  
  return (
    <div className="peer-card">
      <div className="peer-card-header">
        <div className="peer-avatar">
          {peer.avatar && peer.avatar !== 'default-avatar.png' ? (
            <img src={`/src/ProfilePics/${peer.avatar}`} alt={peer.name} />
          ) : (
            <div className="peer-avatar-placeholder">
              {peer.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="peer-rank-badge">{medal}</div>
        </div>
        <div className="peer-header-info">
          <h4 className="peer-name">{peer.name}</h4>
          <div className="peer-rating">
            <span className="stars">{stars}</span>
            <span className="rating-text">{peer.rating || 4.5}/5.0</span>
            {peer.reviewCount > 0 && <span className="review-count">({peer.reviewCount} reviews)</span>}
          </div>
        </div>
      </div>
      
      <div className="peer-card-body">
        {peer.experience && peer.experience !== 'Not specified' && (
          <div className="peer-info-row">
            <span className="info-label">💼 Experience:</span>
            <span className="info-value">{peer.experience}</span>
          </div>
        )}
        
        {peer.skills && peer.skills.length > 0 && (
          <div className="peer-info-row">
            <span className="info-label">🎯 Specialties:</span>
            <div className="peer-skills">
              {peer.skills.slice(0, 3).map((skill, idx) => (
                <span key={idx} className="skill-tag">{skill}</span>
              ))}
            </div>
          </div>
        )}
        
        {peer.bio && peer.bio !== 'No bio available' && (
          <div className="peer-bio">
            <span className="info-label">📝 Bio:</span>
            <p>{peer.bio}</p>
          </div>
        )}
      </div>
      
      <div className="peer-card-footer">
        <button className="peer-action-btn connect-btn">
          <span>💬</span> Connect
        </button>
        <button className="peer-action-btn profile-btn">
          <span>👤</span> View Profile
        </button>
      </div>
    </div>
  );
};

const SkillRecommender = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showFunctionCalls, setShowFunctionCalls] = useState(false);
  const messagesEndRef = useRef(null);

  // Initial greeting
  useEffect(() => {
    const greeting = {
      type: 'ai',
      content: `# 👋 Welcome, ${user?.name || 'Friend'}!\n\n## 🤖 I'm Your AI Learning Companion\n\nI'm here to help you find the **perfect learning peers** and create **personalized roadmaps** based on your goals!\n\n---\n\n## 🎯 What I Need to Know:\n\n- **What skills** do you want to learn?\n- **What's your current** experience level?\n- **What are your** learning goals?\n- **When do you** want to achieve them?\n\n---\n\n## 💡 Quick Start Suggestions:\n\n**Just tell me something like:**\n- "I want to learn React"\n- "Help me become a data scientist"\n- "Find Python mentors for beginners"\n- "Create a full-stack learning path"\n\nI'll analyze your needs and match you with the **best peers** to help you grow! 🚀`,
      timestamp: new Date()
    };
    setMessages([greeting]);
  }, [user]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await api.post('/skill-recommender/chat', {
        message: inputMessage
      });

      if (response.data.success) {
        const aiMessage = {
          type: 'ai',
          content: response.data.response,
          timestamp: new Date(),
          functionCalls: response.data.functionCalls || [],
          recommendedPeers: response.data.recommendedPeers || []
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error('Failed to get AI response');
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        type: 'error',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearConversation = async () => {
    if (!window.confirm('Clear conversation history?')) return;

    try {
      await api.post('/skill-recommender/clear');
      setMessages([{
        type: 'ai',
        content: `Conversation cleared! Let's start fresh. What would you like to learn today?`,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  };

  const renderFunctionCall = (call) => {
    return (
      <div key={`${call.name}-${Date.now()}`} className="function-call">
        <div className="function-name">🔧 {call.name}</div>
        <div className="function-args">
          {JSON.stringify(call.args, null, 2)}
        </div>
        {call.result && (
          <div className="function-result">
            ✓ {call.result.success ? 'Success' : 'Failed'}
            {call.result.users && (
              <div className="function-users">
                Found {call.result.users.length} matching users
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderMessage = (message, index) => {
    return (
      <div key={index} className={`message ${message.type}`}>
        <div className="message-avatar">
          {message.type === 'user' ? (
            user?.avatar ? (
              <img src={`/src/ProfilePics/${user.avatar}`} alt={user.name} />
            ) : (
              <div className="avatar-placeholder">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )
          ) : (
            <div className="ai-avatar">🤖</div>
          )}
        </div>
        <div className="message-content">
          <div className="message-header">
            <span className="message-sender">
              {message.type === 'user' ? user?.name : 'AI Skill Recommender'}
            </span>
            <span className="message-time">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <div className="message-text">
            {message.type === 'ai' ? parseMarkdown(message.content) : 
              message.content.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))
            }
          </div>
          
          {/* Render peer cards if available */}
          {message.recommendedPeers && message.recommendedPeers.length > 0 && (
            <div className="peers-container">
              <div className="peers-grid">
                {message.recommendedPeers.map((peer, idx) => (
                  <PeerCard key={peer.id || idx} peer={peer} rank={idx} />
                ))}
              </div>
            </div>
          )}
          
          {message.functionCalls && message.functionCalls.length > 0 && showFunctionCalls && (
            <div className="function-calls-container">
              <div className="function-calls-title">🔍 AI Actions Performed:</div>
              {message.functionCalls.map(renderFunctionCall)}
            </div>
          )}
        </div>
      </div>
    );
  };

  const suggestedPrompts = [
    "I want to learn React and modern web development",
    "Help me find peers who know Python and machine learning",
    "I'm a beginner looking to learn JavaScript",
    "Show me advanced developers who can teach DevOps"
  ];

  const handleSuggestedPrompt = (prompt) => {
    setInputMessage(prompt);
  };

  return (
    <div className="skill-recommender-container">
      <div className="skill-recommender-header">
        <div className="header-left">
          <h1>🤖 AI Skill Recommender</h1>
          <p>Find your perfect learning match with AI-powered recommendations</p>
        </div>
        <div className="header-actions">
          <button
            className="toggle-debug-btn"
            onClick={() => setShowFunctionCalls(!showFunctionCalls)}
            title={showFunctionCalls ? 'Hide AI actions' : 'Show AI actions'}
          >
            {showFunctionCalls ? '🔍 Hide Debug' : '🔍 Show Debug'}
          </button>
          <button
            className="clear-btn"
            onClick={handleClearConversation}
            title="Clear conversation"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      <div className="chat-container">
        <div className="messages-container">
          {messages.map(renderMessage)}
          {isLoading && (
            <div className="message ai loading">
              <div className="message-avatar">
                <div className="ai-avatar">🤖</div>
              </div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {messages.length === 1 && (
          <div className="suggested-prompts">
            <p className="prompts-title">Try asking:</p>
            <div className="prompts-grid">
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  className="prompt-button"
                  onClick={() => handleSuggestedPrompt(prompt)}
                >
                  💡 {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="input-container" onSubmit={handleSendMessage}>
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Describe what you want to learn..."
            disabled={isLoading}
            className="message-input"
          />
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="send-button"
          >
            {isLoading ? '⏳' : '🚀'} Send
          </button>
        </form>
      </div>

      <div className="ai-info-banner">
        <span className="info-icon">ℹ️</span>
        <span className="info-text">
          This AI analyzes your profile, searches our database, and provides personalized peer recommendations using advanced matching algorithms.
        </span>
      </div>
    </div>
  );
};

export default SkillRecommender;
