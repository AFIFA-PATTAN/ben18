import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Sessions.css';
import api from '../utils/api';

const Sessions = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // all, my-sessions, joined
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comment: '',
    tags: []
  });
  const [newSession, setNewSession] = useState({
    title: '',
    description: '',
    topic: '',
    date: '',
    time: '',
    duration: 60,
    maxParticipants: 5
  });

  const availableTags = [
    'helpful',
    'knowledgeable',
    'patient',
    'responsive',
    'professional',
    'friendly'
  ];

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/sessions');
      // Backend returns { success, count, total, data: [...sessions] }
      const sessionsData = Array.isArray(response.data.data) ? response.data.data : [];
      setSessions(sessionsData);
      setError(null);
    } catch (err) {
      console.error('Error fetching sessions:', err);
      setError(err.response?.data?.message || 'Failed to fetch sessions');
      setSessions([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      const sessionData = {
        title: newSession.title,
        description: newSession.description,
        topic: newSession.topic,
        scheduledTime: new Date(`${newSession.date}T${newSession.time}`).toISOString(),
        duration: parseInt(newSession.duration),
        maxParticipants: parseInt(newSession.maxParticipants)
      };

      await api.post('/sessions', sessionData);
      
      setShowCreateModal(false);
      setNewSession({
        title: '',
        description: '',
        topic: '',
        date: '',
        time: '',
        duration: 60,
        maxParticipants: 5
      });
      fetchSessions();
    } catch (err) {
      console.error('Error creating session:', err);
      alert(err.response?.data?.message || 'Failed to create session');
    }
  };

  const handleJoinSession = async (sessionId) => {
    try {
      console.log('🎯 Joining session with ID:', sessionId);
      
      // Join the session in backend
      const joinResponse = await api.put(`/sessions/${sessionId}/join`);
      const sessionData = joinResponse.data?.data;

      console.log('📦 Session data received:', sessionData);

      if (!sessionData?.meetingLink) {
        console.error('❌ No meeting link in session data');
        alert('No meeting link available');
        return;
      }

      console.log('🔗 Meeting link:', sessionData.meetingLink);

      // Get current user data
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      // Build Jitsi meeting URL with user info
      const displayName = encodeURIComponent(user?.name || 'Guest');
      const email = encodeURIComponent(user?.email || '');
      
      // Create Jitsi URL with user config in hash parameters
      const jitsiUrl = `https://meet.jit.si/${sessionData.meetingLink}#userInfo.displayName="${displayName}"&userInfo.email="${email}"&config.prejoinPageEnabled=false&config.startWithAudioMuted=false&config.startWithVideoMuted=false`;
      
      console.log('� Opening Jitsi meeting directly:', jitsiUrl);
      
      // Open Jitsi meeting in new tab
      window.open(jitsiUrl, '_blank', 'noopener,noreferrer');
      
      console.log('✅ Meeting opened in new tab!');
      
      // Refresh sessions list
      fetchSessions();
    } catch (err) {
      console.error('❌ Error joining session:', err);
      alert(err.response?.data?.message || 'Failed to join session');
    }
  };

  const handleLeaveSession = async (sessionId) => {
    try {
      await api.put(`/sessions/${sessionId}/leave`);
      fetchSessions();
    } catch (err) {
      console.error('Error leaving session:', err);
      alert(err.response?.data?.message || 'Failed to leave session');
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        await api.delete(`/sessions/${sessionId}`);
        fetchSessions();
      } catch (err) {
        console.error('Error deleting session:', err);
        alert(err.response?.data?.message || 'Failed to delete session');
      }
    }
  };

  const openFeedbackModal = (session) => {
    setSelectedSession(session);
    setShowFeedbackModal(true);
  };

  const closeFeedbackModal = () => {
    setShowFeedbackModal(false);
    setSelectedSession(null);
    setFeedbackForm({
      rating: 5,
      comment: '',
      tags: []
    });
  };

  const toggleTag = (tag) => {
    setFeedbackForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    
    if (!selectedSession) return;
    
    try {
      await api.post('/feedback', {
        toUser: selectedSession.host._id,
        session: selectedSession._id,
        rating: feedbackForm.rating,
        comment: feedbackForm.comment,
        tags: feedbackForm.tags
      });
      
      alert('Feedback submitted successfully!');
      closeFeedbackModal();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert(error.response?.data?.message || 'Failed to submit feedback');
    }
  };

  const renderStars = (rating, interactive = false, onChange = null) => {
    return (
      <div className="stars">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            className={`star ${star <= rating ? 'filled' : ''} ${interactive ? 'interactive' : ''}`}
            onClick={() => interactive && onChange && onChange(star)}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const formatDateTime = (dateString) => {
    const sessionDate = new Date(dateString);
    const now = new Date();
    const diffMs = sessionDate - now;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    const timeStr = sessionDate.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    if (diffDays === 0) {
      if (diffHours < 0) return `Ended ${timeStr}`;
      if (diffHours === 0) return 'Starting soon';
      return `Today at ${timeStr}`;
    } else if (diffDays === 1) {
      return `Tomorrow at ${timeStr}`;
    } else if (diffDays < 7) {
      return `${sessionDate.toLocaleDateString('en-US', { weekday: 'long' })} at ${timeStr}`;
    } else {
      return `${sessionDate.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })} at ${timeStr}`;
    }
  };

  const getSessionStatus = (session) => {
    const now = new Date();
    const scheduledTime = new Date(session.scheduledTime);
    const endTime = new Date(scheduledTime.getTime() + session.duration * 60000);

    if (session.status === 'completed') return 'completed';
    if (session.status === 'cancelled') return 'cancelled';
    if (now < scheduledTime) return 'upcoming';
    if (now >= scheduledTime && now < endTime) return 'ongoing';
    return 'completed';
  };

  const filterSessions = () => {
    // Ensure sessions is always an array
    if (!Array.isArray(sessions)) {
      return [];
    }
    
    const userId = JSON.parse(localStorage.getItem('user'))?._id;
    
    switch (activeTab) {
      case 'my-sessions':
        return sessions.filter(s => s.host?._id === userId);
      case 'joined':
        return sessions.filter(s => s.participants?.some(p => p.user?._id === userId));
      default:
        return sessions;
    }
  };

  const filteredSessions = filterSessions();

  return (
    <div className="sessions-page">
      <div className="sessions-container">
        <div className="sessions-header">
          <h1>Learning Sessions</h1>
          <p>Schedule and join collaborative learning sessions</p>
          <button className="btn-create-session" onClick={() => setShowCreateModal(true)}>
            <span>+</span> Create New Session
          </button>
        </div>

        <div className="session-tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Sessions
          </button>
          <button 
            className={`tab ${activeTab === 'my-sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-sessions')}
          >
            My Sessions
          </button>
          <button 
            className={`tab ${activeTab === 'joined' ? 'active' : ''}`}
            onClick={() => setActiveTab('joined')}
          >
            Joined
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading sessions...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : filteredSessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No Sessions Found</h3>
            <p>
              {activeTab === 'all' && 'No learning sessions available. Create one to get started!'}
              {activeTab === 'my-sessions' && "You haven't created any sessions yet."}
              {activeTab === 'joined' && "You haven't joined any sessions yet."}
            </p>
          </div>
        ) : (
          <div className="sessions-list">
            {filteredSessions.map(session => {
              const status = getSessionStatus(session);
              const userId = JSON.parse(localStorage.getItem('user'))?._id;
              const isCreator = session.host?._id === userId;
              const isParticipant = session.participants?.some(p => p.user?._id === userId) || false;
              const isFull = (session.participants?.length || 0) >= (session.maxParticipants || 0);

              return (
                <div key={session._id} className={`session-card status-${status}`}>
                  <div className="session-header">
                    <div className="session-info">
                      <h3>{session.title || 'Untitled Session'}</h3>
                      <span className={`status-badge ${status}`}>
                        {status === 'upcoming' && '🕒 Upcoming'}
                        {status === 'ongoing' && '▶️ Live'}
                        {status === 'completed' && '✓ Completed'}
                        {status === 'cancelled' && '✕ Cancelled'}
                      </span>
                    </div>
                  </div>

                  <p className="session-description">{session.description || 'No description provided'}</p>
                  
                  {session.topic && (
                    <div className="session-topic">
                      <span className="topic-label">Topic:</span> {session.topic}
                    </div>
                  )}

                  <div className="session-details">
                    <div className="detail-item">
                      <span className="icon">📅</span>
                      <span>{formatDateTime(session.scheduledTime)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">⏱️</span>
                      <span>{session.duration || 0} minutes</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">👥</span>
                      <span>{session.participants?.length || 0}/{session.maxParticipants || 0} participants</span>
                    </div>
                    {session.meetingLink && (isCreator || isParticipant) && (
                      <div className="detail-item">
                        <span className="icon">🎥</span>
                        <span>Google Meet ready</span>
                      </div>
                    )}
                  </div>

                  <div className="session-creator">
                    <div className="creator-avatar">
                      {session.host?.avatar ? (
                        <img 
                          src={`/src/ProfilePics/${session.host.avatar}`} 
                          alt={session.host.name}
                          className="creator-avatar-image"
                        />
                      ) : (
                        session.host?.name?.charAt(0).toUpperCase() || 'U'
                      )}
                    </div>
                    <div className="creator-info">
                      <span className="creator-name">{session.host?.name || 'Unknown'}</span>
                      <span className="creator-role">{session.host?.role || 'User'}</span>
                    </div>
                  </div>

                  <div className="session-actions">
                    {isCreator ? (
                      <>
                        {session.meetingLink && (
                          <a 
                            href={session.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-join-meeting"
                          >
                            📹 Join Meeting
                          </a>
                        )}
                        <button className="btn-manage">Manage</button>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteSession(session._id)}
                        >
                          Delete
                        </button>
                      </>
                    ) : isParticipant ? (
                      <>
                        <button 
                          className="btn-join-meeting"
                          onClick={() => handleJoinSession(session._id)}
                        >
                          📹 Join Meeting
                        </button>
                        <button 
                          className="btn-leave"
                          onClick={() => handleLeaveSession(session._id)}
                        >
                          Leave Session
                        </button>
                        {status === 'completed' && (
                          <button 
                            className="btn-feedback"
                            onClick={() => openFeedbackModal(session)}
                          >
                            ⭐ Give Feedback
                          </button>
                        )}
                      </>
                    ) : (
                      <button 
                        className="btn-join"
                        onClick={() => handleJoinSession(session._id)}
                        disabled={isFull}
                      >
                        {isFull ? 'Session Full' : '📹 Join Session & Start Meeting'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Session Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Session</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateSession} className="session-form">
              <div className="form-group">
                <label>Session Title *</label>
                <input
                  type="text"
                  value={newSession.title}
                  onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
                  placeholder="e.g., React Hooks Deep Dive"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={newSession.description}
                  onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                  placeholder="Describe what you'll cover in this session..."
                  rows="4"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    value={newSession.date}
                    onChange={(e) => setNewSession({ ...newSession, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input
                    type="time"
                    value={newSession.time}
                    onChange={(e) => setNewSession({ ...newSession, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Duration (minutes) * (Max: 120 min / 2 hrs)</label>
                  <input
                    type="number"
                    value={newSession.duration}
                    onChange={(e) => setNewSession({ ...newSession, duration: parseInt(e.target.value) })}
                    min="15"
                    max="120"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Max Participants *</label>
                  <input
                    type="number"
                    value={newSession.maxParticipants}
                    onChange={(e) => setNewSession({ ...newSession, maxParticipants: parseInt(e.target.value) })}
                    min="1"
                    max="20"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Topic *</label>
                <input
                  type="text"
                  value={newSession.topic}
                  onChange={(e) => setNewSession({ ...newSession, topic: e.target.value })}
                  placeholder="e.g., Web Development, Data Structures, Machine Learning"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Create Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && selectedSession && (
        <div className="modal-overlay" onClick={closeFeedbackModal}>
          <div className="modal-content feedback-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Give Feedback</h2>
            <p className="feedback-subtitle">Rate your experience with {selectedSession.host?.name}</p>
            
            <form onSubmit={handleSubmitFeedback}>
              <div className="form-group">
                <label>Rating</label>
                {renderStars(
                  feedbackForm.rating,
                  true,
                  (rating) => setFeedbackForm(prev => ({ ...prev, rating }))
                )}
              </div>

              <div className="form-group">
                <label>Comment (Optional)</label>
                <textarea
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm(prev => ({ ...prev, comment: e.target.value }))}
                  placeholder="Share your experience with this session..."
                  maxLength={500}
                  rows={4}
                />
                <span className="char-count">{feedbackForm.comment.length}/500</span>
              </div>

              <div className="form-group">
                <label>Tags (Optional)</label>
                <div className="tags-selection">
                  {availableTags.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-btn ${feedbackForm.tags.includes(tag) ? 'selected' : ''}`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={closeFeedbackModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sessions;
