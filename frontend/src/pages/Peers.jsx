import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import './Peers.css'

const Peers = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [peers, setPeers] = useState([])
  const [filteredPeers, setFilteredPeers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({
    search: '',
    role: 'all',
    skill: '',
    sortBy: 'match' // Sort by match score by default
  })
  const [showAllUsers, setShowAllUsers] = useState(false) // Toggle for showing all users
  const [connectionRequests, setConnectionRequests] = useState(new Set())
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [selectedPeer, setSelectedPeer] = useState(null)
  const [feedbackForm, setFeedbackForm] = useState({
    rating: 5,
    comment: '',
    tags: []
  })

  const availableTags = [
    'helpful',
    'knowledgeable',
    'patient',
    'responsive',
    'professional',
    'friendly'
  ]

  // Matchmaking Algorithm: Calculate match score between users
  const calculateMatchScore = (currentUser, otherUser) => {
    let score = 0
    const matchDetails = {
      canTeach: [], // Skills other user has that current user wants to learn
      canLearn: [], // Skills current user has that other user wants to learn
      commonInterests: [],
      commonSkills: []
    }

    const userSkills = currentUser.skills || []
    const userSkillsToLearn = currentUser.skillsToLearn || []
    const userInterests = currentUser.interests || []
    
    const peerSkills = otherUser.skills || []
    const peerSkillsToLearn = otherUser.skillsToLearn || []
    const peerInterests = otherUser.interests || []

    // 1. HIGHEST PRIORITY: What peer can teach you (peer HAS skills you WANT to learn)
    userSkillsToLearn.forEach(skill => {
      if (peerSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        matchDetails.canTeach.push(skill)
        score += 15  // High value - this is what you're looking for!
      }
    })

    // 2. HIGH PRIORITY: What you can teach peer (you HAVE skills peer WANTS to learn)
    peerSkillsToLearn.forEach(skill => {
      if (userSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        matchDetails.canLearn.push(skill)
        score += 15  // High value - mutual benefit
      }
    })

    // 3. BEST CASE: Mutual learning bonus (both can teach each other)
    if (matchDetails.canTeach.length > 0 && matchDetails.canLearn.length > 0) {
      score += 30  // Huge bonus for perfect mutual learning match!
    }

    // 4. Common interests (lower priority)
    userInterests.forEach(interest => {
      if (peerInterests.some(i => i.toLowerCase() === interest.toLowerCase())) {
        matchDetails.commonInterests.push(interest)
        score += 3  // Lower value
      }
    })

    // 5. Common skills - for potential collaboration (lowest priority)
    userSkills.forEach(skill => {
      if (peerSkills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        matchDetails.commonSkills.push(skill)
        score += 1  // Minimal value
      }
    })

    return { score, ...matchDetails }
  }

  useEffect(() => {
    fetchPeers()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [filters, peers, showAllUsers])

  const fetchPeers = async () => {
    try {
      console.log('Fetching peers from /api/users...')
      const response = await api.get('/users')
      console.log('Response received:', response.data)
      
      // Ensure we always have an array
      const usersData = Array.isArray(response.data) ? response.data : []
      
      // Filter out current user
      const otherUsers = usersData.filter(u => u._id !== user?._id)
      console.log('Filtered peers:', otherUsers)
      setPeers(otherUsers)
      setFilteredPeers(otherUsers)
      setError(null)
    } catch (error) {
      console.error('Error fetching peers:', error)
      console.error('Error response:', error.response?.data)
      setError(error.response?.data?.message || 'Failed to load peers. Please try again.')
      setPeers([])
      setFilteredPeers([])
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    // Ensure peers is always an array
    if (!Array.isArray(peers)) {
      setFilteredPeers([])
      return
    }
    
    let filtered = [...peers]

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(peer => 
        peer.name?.toLowerCase().includes(searchLower) ||
        peer.bio?.toLowerCase().includes(searchLower) ||
        peer.skills?.some(skill => skill.toLowerCase().includes(searchLower))
      )
    }

    // Role filter
    if (filters.role !== 'all') {
      filtered = filtered.filter(peer => peer.role === filters.role)
    }

    // Skill filter
    if (filters.skill) {
      const skillLower = filters.skill.toLowerCase()
      filtered = filtered.filter(peer => 
        peer.skills?.some(skill => skill.toLowerCase().includes(skillLower))
      )
    }

    // Calculate match scores for each peer
    filtered = filtered.map(peer => {
      const matchData = calculateMatchScore(user, peer)
      return {
        ...peer,
        matchScore: matchData.score,
        canTeach: matchData.canTeach,
        canLearn: matchData.canLearn,
        commonInterests: matchData.commonInterests,
        commonSkills: matchData.commonSkills
      }
    })

    // Sort by match score
    filtered.sort((a, b) => b.matchScore - a.matchScore)

    // Show top 5 best matches or all users based on toggle
    if (!showAllUsers) {
      // Filter out users with 0 match score
      filtered = filtered.filter(peer => peer.matchScore > 0)
      // Keep only top 5 matches
      filtered = filtered.slice(0, 5)
    }

    setFilteredPeers(filtered)
  }

  const handleConnect = async (peerId) => {
    try {
      setConnectionRequests(prev => new Set(prev).add(peerId))
      await api.post('/connections', { receiverId: peerId })
      alert('Connection request sent!')
    } catch (error) {
      console.error('Error sending connection request:', error)
      alert(error.response?.data?.message || 'Failed to send connection request')
      setConnectionRequests(prev => {
        const newSet = new Set(prev)
        newSet.delete(peerId)
        return newSet
      })
    }
  }

  const handleMessage = (peerId) => {
    navigate(`/chat?user=${peerId}`)
  }

  const handleFilterChange = (e) => {
    setFilters(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const openFeedbackModal = (peer) => {
    setSelectedPeer(peer)
    setShowFeedbackModal(true)
  }

  const closeFeedbackModal = () => {
    setShowFeedbackModal(false)
    setSelectedPeer(null)
    setFeedbackForm({
      rating: 5,
      comment: '',
      tags: []
    })
  }

  const toggleTag = (tag) => {
    setFeedbackForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }))
  }

  const handleSubmitFeedback = async (e) => {
    e.preventDefault()
    
    if (!selectedPeer) return
    
    try {
      await api.post('/feedback', {
        toUser: selectedPeer._id,
        rating: feedbackForm.rating,
        comment: feedbackForm.comment,
        tags: feedbackForm.tags
      })
      
      alert('Feedback submitted successfully!')
      closeFeedbackModal()
    } catch (error) {
      console.error('Error submitting feedback:', error)
      alert(error.response?.data?.message || 'Failed to submit feedback')
    }
  }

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
    )
  }

  return (
    <div className="peers-page">
      <div className="peers-container">
        <header className="peers-header">
          <div className="header-content">
            <div>
              <h1>{showAllUsers ? '👥 All Users' : '🎯 Top 5 Best Matches'}</h1>
              <p>{showAllUsers ? 'Browse all available peers in the community' : 'Your best learning matches based on complementary skills'}</p>
            </div>
            <button 
              className="toggle-view-btn"
              onClick={() => setShowAllUsers(!showAllUsers)}
            >
              {showAllUsers ? '🎯 Show Top Matches' : '👥 View All Users'}
            </button>
          </div>
        </header>

        {/* Filters */}
        <div className="filters">
          <div className="filter-group">
            <input
              type="text"
              name="search"
              placeholder="Search by name, skills, or bio..."
              value={filters.search}
              onChange={handleFilterChange}
              className="search-input"
            />
          </div>

          <div className="filter-group">
            <select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="all">All Roles</option>
              <option value="learner">Learners</option>
              <option value="mentor">Mentors</option>
              <option value="both">Both</option>
            </select>
          </div>

          <div className="filter-group">
            <input
              type="text"
              name="skill"
              placeholder="Filter by skill..."
              value={filters.skill}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Results Count */}
        {!loading && filteredPeers.length > 0 && (
          <div className="results-count">
            {showAllUsers ? (
              <p>Showing <strong>{filteredPeers.length}</strong> {filteredPeers.length === 1 ? 'user' : 'users'}</p>
            ) : (
              <p>Top <strong>{filteredPeers.length}</strong> {filteredPeers.length === 1 ? 'match' : 'matches'} • Highest score: <strong>{filteredPeers[0]?.matchScore || 0}</strong></p>
            )}
          </div>
        )}

        {/* Peers Grid */}
        {loading ? (
          <div className="loading">Loading peers...</div>
        ) : filteredPeers.length === 0 ? (
          <div className="empty-state">
            <p>{showAllUsers ? 'No peers found matching your criteria' : 'No compatible matches found. Try updating your skills or interests in your profile!'}</p>
          </div>
        ) : (
          <div className="peers-grid">
            {filteredPeers.map((peer, index) => (
              <div key={peer._id} className="peer-card">
                {/* Match Rank & Score Badge - only show in top matches mode */}
                {!showAllUsers && peer.matchScore > 0 && (
                  <div className="match-badge-container">
                    <div className="match-rank">#{index + 1}</div>
                    <div className="match-badge">
                      Score: {peer.matchScore}
                    </div>
                  </div>
                )}

                <div className="peer-avatar">
                  {peer.avatar ? (
                    <img 
                      src={`/src/ProfilePics/${peer.avatar}`} 
                      alt={peer.name}
                      className="peer-avatar-image"
                    />
                  ) : (
                    peer.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                
                <h3 className="peer-name">{peer.name}</h3>
                
                <span className="peer-role">{peer.role}</span>
                
                {/* Rating Display */}
                <div className="peer-rating">
                  {peer.rating > 0 ? (
                    <>
                      <div className="rating-stars">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span key={star} className={`star ${star <= Math.round(peer.rating) ? 'filled' : ''}`}>
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="rating-text">
                        {peer.rating.toFixed(1)} ({peer.reviewCount || 0} {peer.reviewCount === 1 ? 'review' : 'reviews'})
                      </span>
                    </>
                  ) : (
                    <div className="no-rating">
                      <div className="rating-stars">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span key={star} className="star">★</span>
                        ))}
                      </div>
                      <span className="rating-text">No reviews yet</span>
                    </div>
                  )}
                </div>
                
                {peer.bio && (
                  <p className="peer-bio">{peer.bio}</p>
                )}

                {/* Learning Opportunities - show in best match mode or if score > 10 */}
                {(!showAllUsers || peer.matchScore > 10) && peer.canTeach && peer.canTeach.length > 0 && (
                  <div className="match-section">
                    <p className="match-label">👨‍🏫 They can teach you:</p>
                    <div className="match-tags">
                      {peer.canTeach.map((skill, idx) => (
                        <span key={idx} className="match-tag teach">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

                {(!showAllUsers || peer.matchScore > 10) && peer.canLearn && peer.canLearn.length > 0 && (
                  <div className="match-section">
                    <p className="match-label">🎓 You can teach them:</p>
                    <div className="match-tags">
                      {peer.canLearn.map((skill, idx) => (
                        <span key={idx} className="match-tag learn">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

                {(!showAllUsers || peer.matchScore > 5) && peer.commonInterests && peer.commonInterests.length > 0 && (
                  <div className="match-section">
                    <p className="match-label">❤️ Common interests:</p>
                    <div className="match-tags">
                      {peer.commonInterests.map((interest, idx) => (
                        <span key={idx} className="match-tag interest">{interest}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {peer.skills && peer.skills.length > 0 && (
                  <div className="peer-skills">
                    {peer.skills.slice(0, 3).map((skill, index) => (
                      <span key={index} className="skill-tag">{skill}</span>
                    ))}
                    {peer.skills.length > 3 && (
                      <span className="skill-tag">+{peer.skills.length - 3}</span>
                    )}
                  </div>
                )}
                
                <div className="peer-stats">
                  <div className="stat">
                    <span className="stat-icon">📚</span>
                    <span className="stat-value">{peer.activityStats?.sessionsCompleted || 0}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-icon">⏱️</span>
                    <span className="stat-value">{peer.activityStats?.hoursSpent || 0}h</span>
                  </div>
                </div>
                
                <div className="peer-actions">
                  <button 
                    className="btn-connect"
                    onClick={() => handleConnect(peer._id)}
                    disabled={connectionRequests.has(peer._id)}
                  >
                    {connectionRequests.has(peer._id) ? 'Request Sent' : 'Connect'}
                  </button>
                  <button 
                    className="btn-message"
                    onClick={() => handleMessage(peer._id)}
                  >
                    Message
                  </button>
                  <button 
                    className="btn-feedback"
                    onClick={() => openFeedbackModal(peer)}
                  >
                    Give Feedback
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && selectedPeer && (
        <div className="modal-overlay" onClick={closeFeedbackModal}>
          <div className="modal-content feedback-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Give Feedback</h2>
            <p className="feedback-subtitle">Rate your experience with {selectedPeer.name}</p>
            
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
                  placeholder="Share your experience..."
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
                <button type="button" className="btn-cancel-modal" onClick={closeFeedbackModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit-modal">
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Peers
