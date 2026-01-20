import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import './Notifications.css'

const Notifications = () => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [connectionRequests, setConnectionRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all') // 'all', 'requests', 'sessions'

  useEffect(() => {
    fetchNotifications()
    fetchConnectionRequests()
  }, [])

  const fetchNotifications = async () => {
    try {
      // This would fetch general notifications (sessions, updates, etc.)
      // For now, we'll simulate with empty array
      setNotifications([])
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  const fetchConnectionRequests = async () => {
    try {
      const response = await api.get('/connections')
      // Ensure we have an array to work with
      const connectionsData = response.data?.data || response.data || []
      const dataArray = Array.isArray(connectionsData) ? connectionsData : []
      
      // Filter only pending requests where current user is the recipient
      const pendingRequests = dataArray.filter(
        conn => conn.status === 'pending' && conn.recipient?._id === user?._id
      )
      setConnectionRequests(pendingRequests)
    } catch (error) {
      console.error('Error fetching connection requests:', error)
      setConnectionRequests([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptRequest = async (connectionId) => {
    try {
      await api.put(`/connections/${connectionId}`, { action: 'accept' })
      // Update local state
      setConnectionRequests(prev => prev.filter(req => req._id !== connectionId))
      alert('Connection request accepted!')
    } catch (error) {
      console.error('Error accepting request:', error)
      alert(error.response?.data?.message || 'Failed to accept request')
    }
  }

  const handleRejectRequest = async (connectionId) => {
    try {
      await api.put(`/connections/${connectionId}`, { action: 'reject' })
      // Update local state
      setConnectionRequests(prev => prev.filter(req => req._id !== connectionId))
      alert('Connection request rejected')
    } catch (error) {
      console.error('Error rejecting request:', error)
      alert(error.response?.data?.message || 'Failed to reject request')
    }
  }

  const getFilteredNotifications = () => {
    // Ensure arrays are always valid
    const validConnectionRequests = Array.isArray(connectionRequests) ? connectionRequests : []
    const validNotifications = Array.isArray(notifications) ? notifications : []
    
    if (activeTab === 'requests') {
      return validConnectionRequests
    }
    if (activeTab === 'sessions') {
      return validNotifications.filter(n => n.type === 'session')
    }
    // 'all' - combine everything
    return [...validConnectionRequests, ...validNotifications]
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="notifications-page">
      <div className="notifications-container">
        <header className="notifications-header">
          <h1>🔔 Notifications</h1>
          <p>Stay updated with connection requests and session updates</p>
        </header>

        {/* Tabs */}
        <div className="notification-tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All
            {(connectionRequests.length + notifications.length > 0) && (
              <span className="badge">{connectionRequests.length + notifications.length}</span>
            )}
          </button>
          <button 
            className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            Connection Requests
            {connectionRequests.length > 0 && (
              <span className="badge">{connectionRequests.length}</span>
            )}
          </button>
          <button 
            className={`tab ${activeTab === 'sessions' ? 'active' : ''}`}
            onClick={() => setActiveTab('sessions')}
          >
            Sessions
          </button>
        </div>

        {/* Notifications List */}
        <div className="notifications-list">
          {loading ? (
            <div className="loading">Loading notifications...</div>
          ) : getFilteredNotifications().length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔕</div>
              <h3>No notifications</h3>
              <p>You're all caught up! Check back later for updates.</p>
            </div>
          ) : (
            <>
              {/* Connection Requests */}
              {(activeTab === 'all' || activeTab === 'requests') && 
                Array.isArray(connectionRequests) && 
                connectionRequests.map(request => (
                <div key={request._id} className="notification-card request-card">
                  <div className="notification-avatar">
                    {request.requester?.avatar ? (
                      <img 
                        src={`/src/ProfilePics/${request.requester.avatar}`} 
                        alt={request.requester.name}
                        className="notification-avatar-image"
                      />
                    ) : (
                      request.requester?.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  
                  <div className="notification-content">
                    <div className="notification-header">
                      <h4>New Connection Request</h4>
                      <span className="notification-time">{formatDate(request.createdAt)}</span>
                    </div>
                    
                    <p className="notification-message">
                      <strong>{request.requester?.name || 'Unknown User'}</strong> wants to connect with you
                    </p>
                    
                    {request.requester?.role && (
                      <span className="user-role">{request.requester.role}</span>
                    )}
                    
                    {request.requester?.skills?.length > 0 && (
                      <div className="user-skills">
                        {request.requester.skills.slice(0, 3).map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))}
                      </div>
                    )}
                    
                    <div className="notification-actions">
                      <button 
                        className="btn-accept"
                        onClick={() => handleAcceptRequest(request._id)}
                      >
                        Accept
                      </button>
                      <button 
                        className="btn-reject"
                        onClick={() => handleRejectRequest(request._id)}
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Session Notifications (placeholder for future) */}
              {(activeTab === 'all' || activeTab === 'sessions') && notifications.map(notification => (
                <div key={notification.id} className="notification-card session-card">
                  <div className="notification-icon">📅</div>
                  
                  <div className="notification-content">
                    <div className="notification-header">
                      <h4>{notification.title}</h4>
                      <span className="notification-time">{formatDate(notification.createdAt)}</span>
                    </div>
                    
                    <p className="notification-message">{notification.message}</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Notifications
