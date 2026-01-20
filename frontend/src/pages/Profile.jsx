import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import './Profile.css'

const Profile = () => {
  const { user, updateProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [editMode, setEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    role: user?.role || 'learner',
    skills: user?.skills || [],
    skillsToLearn: user?.skillsToLearn || [],
    interests: user?.interests || [],
    avatar: user?.avatar || ''
  })

  const [skillInput, setSkillInput] = useState('')
  const [skillToLearnInput, setSkillToLearnInput] = useState('')
  const [interestInput, setInterestInput] = useState('')
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  
  // Available profile pictures from ProfilePics folder
  const availableAvatars = [
    'WhatsApp Image 2025-10-16 at 19.48.34_7e8de764.jpg',
    'WhatsApp Image 2025-10-16 at 19.52.45_e77bd296.jpg',
    'WhatsApp Image 2025-10-16 at 20.09.30_14982cc7.jpg',
    'WhatsApp Image 2025-10-16 at 20.11.33_78a08c18.jpg',
    'WhatsApp Image 2025-10-16 at 20.12.25_5a231c36.jpg',
    'WhatsApp Image 2025-10-16 at 20.13.26_897e26ab.jpg',
    'WhatsApp Image 2025-10-16 at 20.20.09_ffb60124.jpg',
    'WhatsApp Image 2025-10-16 at 20.21.06_f80f346a.jpg',
    'WhatsApp Image 2025-10-16 at 20.25.21_fbdfdddf.jpg',
    'WhatsApp Image 2025-10-16 at 20.27.23_c3690e44.jpg',
    'WhatsApp Image 2025-10-16 at 20.31.49_dd33c89d.jpg'
  ]

  const [stats, setStats] = useState({
    sessionsCompleted: 0,
    hoursSpent: 0,
    connections: 0,
    rank: 'Beginner'
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        role: user.role || 'learner',
        skills: user.skills || [],
        skillsToLearn: user.skillsToLearn || [],
        interests: user.interests || [],
        avatar: user.avatar || ''
      })
      
      // Set stats from user data
      if (user.activityStats) {
        setStats({
          sessionsCompleted: user.activityStats.sessionsCompleted || 0,
          hoursSpent: user.activityStats.hoursSpent || 0,
          connections: user.connections?.length || 0,
          rank: user.activityStats.rank || 'Beginner'
        })
      }
      
      // Fetch reviews when user data is available
      fetchReviews()
    }
  }, [user])

  const fetchReviews = async () => {
    if (!user?._id) return
    
    try {
      setReviewsLoading(true)
      const response = await api.get(`/feedback/user/${user._id}`)
      setReviews(response.data.data || [])
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setReviewsLoading(false)
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      return 'Today'
    } else if (diffDays === 1) {
      return 'Yesterday'
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7)
      return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30)
      return `${months} ${months === 1 ? 'month' : 'months'} ago`
    } else {
      const years = Math.floor(diffDays / 365)
      return `${years} ${years === 1 ? 'year' : 'years'} ago`
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault()
      if (!formData.skills.includes(skillInput.trim())) {
        setFormData(prev => ({
          ...prev,
          skills: [...prev.skills, skillInput.trim()]
        }))
      }
      setSkillInput('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }))
  }

  const addSkillToLearn = (e) => {
    if (e.key === 'Enter' && skillToLearnInput.trim()) {
      e.preventDefault()
      if (!formData.skillsToLearn.includes(skillToLearnInput.trim())) {
        setFormData(prev => ({
          ...prev,
          skillsToLearn: [...prev.skillsToLearn, skillToLearnInput.trim()]
        }))
      }
      setSkillToLearnInput('')
    }
  }

  const removeSkillToLearn = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsToLearn: prev.skillsToLearn.filter(skill => skill !== skillToRemove)
    }))
  }

  const addInterest = (e) => {
    if (e.key === 'Enter' && interestInput.trim()) {
      e.preventDefault()
      if (!formData.interests.includes(interestInput.trim())) {
        setFormData(prev => ({
          ...prev,
          interests: [...prev.interests, interestInput.trim()]
        }))
      }
      setInterestInput('')
    }
  }

  const removeInterest = (interestToRemove) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(interest => interest !== interestToRemove)
    }))
  }

  const handleAvatarSelect = (avatarName) => {
    setFormData(prev => ({
      ...prev,
      avatar: avatarName
    }))
    setShowAvatarPicker(false)
  }

  const handleSave = async () => {
    setLoading(true)
    setMessage({ type: '', text: '' })

    const updateData = {
      name: formData.name,
      bio: formData.bio,
      role: formData.role,
      skills: formData.skills,
      skillsToLearn: formData.skillsToLearn,
      interests: formData.interests,
      avatar: formData.avatar
    }

    const result = await updateProfile(updateData)
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setEditMode(false)
      setShowAvatarPicker(false)
    } else {
      setMessage({ type: 'error', text: result.message })
    }
    
    setLoading(false)
  }

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      bio: user?.bio || '',
      role: user?.role || 'learner',
      skills: user?.skills || [],
      skillsToLearn: user?.skillsToLearn || [],
      interests: user?.interests || [],
      avatar: user?.avatar || ''
    })
    setSkillInput('')
    setSkillToLearnInput('')
    setInterestInput('')
    setEditMode(false)
    setShowAvatarPicker(false)
    setMessage({ type: '', text: '' })
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Header */}
        <header className="profile-header">
          <div className="avatar-section">
            <div className="avatar-container">
              <div className="avatar">
                {formData.avatar ? (
                  <img 
                    src={`/src/ProfilePics/${formData.avatar}`} 
                    alt={user?.name}
                    className="avatar-image"
                  />
                ) : (
                  user?.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              {editMode && (
                <button 
                  className="btn-change-avatar"
                  onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                  type="button"
                >
                  📷 Change Photo
                </button>
              )}
            </div>
            <div className="user-info">
              <h1>{user?.name}</h1>
              <p className="email">{user?.email}</p>
              <span className="role-badge">{user?.role}</span>
            </div>
          </div>
          
          <div className="header-actions">
            {!editMode ? (
              <button className="btn-edit" onClick={() => setEditMode(true)}>
                Edit Profile
              </button>
            ) : (
              <div className="edit-actions">
                <button className="btn-save" onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button className="btn-cancel" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Message */}
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{stats.sessionsCompleted}</div>
            <div className="stat-label">Sessions</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div className="stat-value">{stats.hoursSpent}</div>
            <div className="stat-label">Hours</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🤝</div>
            <div className="stat-value">{stats.connections}</div>
            <div className="stat-label">Connections</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-value">{stats.rank}</div>
            <div className="stat-label">Rank</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`tab ${activeTab === 'skills' ? 'active' : ''}`}
            onClick={() => setActiveTab('skills')}
          >
            Skills
          </button>
          <button 
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({user?.reviewCount || 0})
          </button>
          <button 
            className={`tab ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            Activity
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'profile' && (
            <div className="profile-section">
              <div className="form-group">
                <label>Name</label>
                {editMode ? (
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                ) : (
                  <p>{user?.name}</p>
                )}
              </div>

              <div className="form-group">
                <label>Role</label>
                {editMode ? (
                  <select 
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="role-select"
                  >
                    <option value="learner">Learner</option>
                    <option value="mentor">Mentor</option>
                    <option value="both">Both (Learner & Mentor)</option>
                  </select>
                ) : (
                  <p className="role-display">
                    <span className="role-badge-display">{user?.role}</span>
                  </p>
                )}
              </div>

              <div className="form-group">
                <label>Bio</label>
                {editMode ? (
                  <textarea 
                    name="bio"
                    rows="4"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p>{user?.bio || 'No bio yet'}</p>
                )}
              </div>

              <div className="form-group">
                <label>Joined</label>
                <p>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="skills-section">
              {/* Skills They Have */}
              <div className="form-group">
                <label>💼 Skills I Have</label>
                <div className="tags">
                  {formData.skills.map((skill, index) => (
                    <span key={index} className="tag skill-tag">
                      {skill}
                      {editMode && (
                        <button 
                          type="button"
                          className="tag-remove" 
                          onClick={() => removeSkill(skill)}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {formData.skills.length === 0 && !editMode && (
                    <p className="empty-state">No skills added yet</p>
                  )}
                </div>
                {editMode && (
                  <div className="input-with-hint">
                    <input 
                      type="text" 
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={addSkill}
                      placeholder="Type a skill and press Enter (e.g., JavaScript, Python)"
                      className="tag-input"
                    />
                    <small className="hint">Press Enter to add</small>
                  </div>
                )}
              </div>

              {/* Skills To Learn */}
              <div className="form-group">
                <label>🎯 Skills I Want to Learn</label>
                <div className="tags">
                  {formData.skillsToLearn.map((skill, index) => (
                    <span key={index} className="tag learn-tag">
                      {skill}
                      {editMode && (
                        <button 
                          type="button"
                          className="tag-remove" 
                          onClick={() => removeSkillToLearn(skill)}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {formData.skillsToLearn.length === 0 && !editMode && (
                    <p className="empty-state">No learning goals yet</p>
                  )}
                </div>
                {editMode && (
                  <div className="input-with-hint">
                    <input 
                      type="text" 
                      value={skillToLearnInput}
                      onChange={(e) => setSkillToLearnInput(e.target.value)}
                      onKeyPress={addSkillToLearn}
                      placeholder="Type a skill and press Enter (e.g., React, Machine Learning)"
                      className="tag-input"
                    />
                    <small className="hint">Press Enter to add</small>
                  </div>
                )}
              </div>

              {/* Interests */}
              <div className="form-group">
                <label>❤️ Interests</label>
                <div className="tags">
                  {formData.interests.map((interest, index) => (
                    <span key={index} className="tag interest-tag">
                      {interest}
                      {editMode && (
                        <button 
                          type="button"
                          className="tag-remove" 
                          onClick={() => removeInterest(interest)}
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                  {formData.interests.length === 0 && !editMode && (
                    <p className="empty-state">No interests added yet</p>
                  )}
                </div>
                {editMode && (
                  <div className="input-with-hint">
                    <input 
                      type="text" 
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyPress={addInterest}
                      placeholder="Type an interest and press Enter (e.g., Web Development, AI)"
                      className="tag-input"
                    />
                    <small className="hint">Press Enter to add</small>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-section">
              <div className="reviews-header">
                <h3>Reviews & Ratings</h3>
                {user?.rating > 0 && (
                  <div className="overall-rating">
                    <span className="rating-number-large">{user.rating.toFixed(1)}</span>
                    <div className="rating-details">
                      <div className="rating-stars-large">
                        {[1, 2, 3, 4, 5].map(star => (
                          <span key={star} className={`star ${star <= Math.round(user.rating) ? 'filled' : ''}`}>
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="review-count">{user.reviewCount || 0} {user.reviewCount === 1 ? 'review' : 'reviews'}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="reviews-list">
                {reviewsLoading ? (
                  <div className="loading-reviews">Loading reviews...</div>
                ) : reviews.length === 0 ? (
                  <div className="empty-state">
                    <p>No reviews yet</p>
                    <small>Complete sessions with peers to receive feedback</small>
                  </div>
                ) : (
                  reviews.map(review => (
                    <div key={review._id} className="review-card">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <div className="reviewer-avatar">
                            {review.fromUser?.avatar ? (
                              <img 
                                src={`/src/ProfilePics/${review.fromUser.avatar}`} 
                                alt={review.fromUser.name}
                                className="reviewer-avatar-image"
                              />
                            ) : (
                              review.fromUser?.name?.charAt(0).toUpperCase() || 'U'
                            )}
                          </div>
                          <div className="reviewer-details">
                            <h4>{review.fromUser?.name || 'Anonymous'}</h4>
                            <span className="review-date">{formatDate(review.createdAt)}</span>
                          </div>
                        </div>
                        <div className="review-rating-stars">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} className={`star ${star <= review.rating ? 'filled' : ''}`}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {review.comment && (
                        <p className="review-comment">{review.comment}</p>
                      )}
                      
                      {review.tags && review.tags.length > 0 && (
                        <div className="review-tags">
                          {review.tags.map((tag, index) => (
                            <span key={index} className="review-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="activity-section">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                <p className="empty-state">No recent activity</p>
              </div>
            </div>
          )}
        </div>

        {/* Avatar Picker Modal */}
        {showAvatarPicker && (
          <div className="avatar-picker-overlay" onClick={() => setShowAvatarPicker(false)}>
            <div className="avatar-picker-modal" onClick={(e) => e.stopPropagation()}>
              <div className="avatar-picker-header">
                <h3>Choose Profile Picture</h3>
                <button 
                  className="btn-close-picker"
                  onClick={() => setShowAvatarPicker(false)}
                >
                  ×
                </button>
              </div>
              <div className="avatar-picker-grid">
                {availableAvatars.map((avatar, index) => (
                  <div 
                    key={index}
                    className={`avatar-option ${formData.avatar === avatar ? 'selected' : ''}`}
                    onClick={() => handleAvatarSelect(avatar)}
                  >
                    <img 
                      src={`/src/ProfilePics/${avatar}`} 
                      alt={`Avatar ${index + 1}`}
                    />
                    {formData.avatar === avatar && (
                      <div className="selected-badge">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
