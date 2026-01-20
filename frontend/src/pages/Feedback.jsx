import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import './Feedback.css'

const Feedback = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('received') // received or given
  const [receivedFeedback, setReceivedFeedback] = useState([])
  const [givenFeedback, setGivenFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ avgRating: 0, totalFeedback: 0 })
  const [showModal, setShowModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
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

  useEffect(() => {
    fetchFeedback()
  }, [activeTab])

  const fetchFeedback = async () => {
    try {
      setLoading(true)
      if (activeTab === 'received') {
        const response = await api.get(`/feedback/user/${user._id}`)
        setReceivedFeedback(response.data.data)
        setStats({
          avgRating: response.data.avgRating,
          totalFeedback: response.data.totalFeedback
        })
      } else {
        const response = await api.get('/feedback/given')
        setGivenFeedback(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching feedback:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitFeedback = async (e) => {
    e.preventDefault()
    try {
      await api.post('/feedback', {
        toUser: selectedUser._id,
        rating: feedbackForm.rating,
        comment: feedbackForm.comment,
        tags: feedbackForm.tags
      })
      alert('Feedback submitted successfully!')
      setShowModal(false)
      setFeedbackForm({ rating: 5, comment: '', tags: [] })
      fetchFeedback()
    } catch (error) {
      console.error('Error submitting feedback:', error)
      alert(error.response?.data?.message || 'Failed to submit feedback')
    }
  }

  const toggleTag = (tag) => {
    setFeedbackForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }))
  }

  const renderStars = (rating, size = 'medium', interactive = false, onChange = null) => {
    return (
      <div className={`stars stars-${size}`}>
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        <header className="feedback-header">
          <h1>⭐ Feedback & Ratings</h1>
          <p>View feedback from peers and give feedback to others</p>
        </header>

        {/* Stats Card */}
        {activeTab === 'received' && (
          <div className="stats-card">
            <div className="stat-item">
              <div className="stat-value">{stats.avgRating}</div>
              <div className="stat-label">Average Rating</div>
              {renderStars(Math.round(stats.avgRating), 'large')}
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <div className="stat-value">{stats.totalFeedback}</div>
              <div className="stat-label">Total Reviews</div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'received' ? 'active' : ''}`}
            onClick={() => setActiveTab('received')}
          >
            📥 Received ({receivedFeedback.length})
          </button>
          <button
            className={`tab ${activeTab === 'given' ? 'active' : ''}`}
            onClick={() => setActiveTab('given')}
          >
            📤 Given ({givenFeedback.length})
          </button>
        </div>

        {/* Feedback List */}
        {loading ? (
          <div className="loading">Loading feedback...</div>
        ) : (
          <div className="feedback-list">
            {activeTab === 'received' ? (
              receivedFeedback.length === 0 ? (
                <div className="empty-state">
                  <p>No feedback received yet</p>
                </div>
              ) : (
                receivedFeedback.map(feedback => (
                  <div key={feedback._id} className="feedback-card">
                    <div className="feedback-header-card">
                      <div className="user-info">
                        <div className="user-avatar">
                          {feedback.fromUser?.avatar ? (
                            <img 
                              src={`/src/ProfilePics/${feedback.fromUser.avatar}`} 
                              alt={feedback.fromUser.name}
                              className="user-avatar-image"
                            />
                          ) : (
                            feedback.fromUser?.name?.charAt(0).toUpperCase() || 'U'
                          )}
                        </div>
                        <div>
                          <h3>{feedback.fromUser?.name}</h3>
                          <span className="feedback-date">{formatDate(feedback.createdAt)}</span>
                        </div>
                      </div>
                      {renderStars(feedback.rating, 'medium')}
                    </div>
                    
                    {feedback.comment && (
                      <p className="feedback-comment">{feedback.comment}</p>
                    )}
                    
                    {feedback.tags && feedback.tags.length > 0 && (
                      <div className="feedback-tags">
                        {feedback.tags.map((tag, idx) => (
                          <span key={idx} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )
            ) : (
              givenFeedback.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't given any feedback yet</p>
                </div>
              ) : (
                givenFeedback.map(feedback => (
                  <div key={feedback._id} className="feedback-card">
                    <div className="feedback-header-card">
                      <div className="user-info">
                        <div className="user-avatar">
                          {feedback.toUser?.avatar ? (
                            <img 
                              src={`/src/ProfilePics/${feedback.toUser.avatar}`} 
                              alt={feedback.toUser.name}
                              className="user-avatar-image"
                            />
                          ) : (
                            feedback.toUser?.name?.charAt(0).toUpperCase() || 'U'
                          )}
                        </div>
                        <div>
                          <h3>{feedback.toUser?.name}</h3>
                          <span className="feedback-date">{formatDate(feedback.createdAt)}</span>
                        </div>
                      </div>
                      {renderStars(feedback.rating, 'medium')}
                    </div>
                    
                    {feedback.comment && (
                      <p className="feedback-comment">{feedback.comment}</p>
                    )}
                    
                    {feedback.tags && feedback.tags.length > 0 && (
                      <div className="feedback-tags">
                        {feedback.tags.map((tag, idx) => (
                          <span key={idx} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )
            )}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Give Feedback to {selectedUser?.name}</h2>
            
            <form onSubmit={handleSubmitFeedback}>
              <div className="form-group">
                <label>Rating</label>
                {renderStars(
                  feedbackForm.rating,
                  'large',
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
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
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
  )
}

export default Feedback
