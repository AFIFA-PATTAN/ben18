import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import './Scheduling.css'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DURATIONS = [30, 45, 60, 90, 120]

const Scheduling = () => {
  const { user } = useAuth()
  const [tab, setTab] = useState('upcoming')
  const [bookings, setBookings] = useState([])
  const [mentors, setMentors] = useState([])
  const [availability, setAvailability] = useState({ weeklySlots: [], bufferMinutes: 15 })
  const [loading, setLoading] = useState(false)
  
  // Booking form
  const [selectedMentor, setSelectedMentor] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState([])
  const [mentorWeeklyView, setMentorWeeklyView] = useState(null)
  const [bookingData, setBookingData] = useState({
    topic: '',
    duration: 60,
    slot: null,
    isRecurring: false,
    recurringType: 'weekly',
    occurrences: 4
  })

  useEffect(() => {
    fetchBookings()
    fetchMentors()
    fetchAvailability()
  }, [])

  const fetchBookings = async () => {
    try {
      const res = await api.get('/scheduling/bookings')
      setBookings(res.data.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchMentors = async () => {
    try {
      const res = await api.get('/users')
      const users = Array.isArray(res.data) ? res.data : []
      // Only show users who are mentors (role: 'mentor' or 'both') and not the current user
      setMentors(users.filter(u => 
        u._id !== user._id && 
        (u.role === 'mentor' || u.role === 'both')
      ))
    } catch (err) {
      console.error(err)
    }
  }

  const fetchAvailability = async () => {
    try {
      const res = await api.get(`/scheduling/availability/${user._id}`)
      if (res.data.data.weeklySlots) {
        setAvailability(res.data.data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const fetchSlots = async (mentorId, date, duration) => {
    try {
      const res = await api.get(`/scheduling/slots/${mentorId}`, {
        params: { date, duration }
      })
      setAvailableSlots(res.data.data)
    } catch (err) {
      console.error(err)
      alert('Error loading slots')
    }
  }

  const fetchMentorWeeklyView = async (mentorId) => {
    try {
      // Get mentor's availability
      const availRes = await api.get(`/scheduling/availability/${mentorId}`)
      const mentorAvail = availRes.data.data

      // Get mentor's bookings for next 7 days
      const today = new Date()
      const weekAhead = new Date(today)
      weekAhead.setDate(weekAhead.getDate() + 7)
      
      const bookingsRes = await api.get(`/scheduling/bookings`, {
        params: { 
          role: 'mentor',
          mentorId: mentorId
        }
      })
      
      const mentorBookings = bookingsRes.data.data.filter(b => 
        b.mentor._id === mentorId && 
        ['pending', 'confirmed'].includes(b.status) &&
        new Date(b.startTime) <= weekAhead
      )

      setMentorWeeklyView({
        availability: mentorAvail,
        bookings: mentorBookings
      })
    } catch (err) {
      console.error(err)
    }
  }

  const handleSaveAvailability = async (e) => {
    e.preventDefault()
    try {
      await api.post('/scheduling/availability', availability)
      alert('Availability saved!')
    } catch (err) {
      alert('Error saving availability')
    }
  }

  const addSlot = (day) => {
    setAvailability(prev => ({
      ...prev,
      weeklySlots: [...prev.weeklySlots, { day, startTime: '09:00', endTime: '17:00' }]
    }))
  }

  const removeSlot = (index) => {
    setAvailability(prev => ({
      ...prev,
      weeklySlots: prev.weeklySlots.filter((_, i) => i !== index)
    }))
  }

  const updateSlot = (index, field, value) => {
    setAvailability(prev => {
      const slots = [...prev.weeklySlots]
      slots[index][field] = value
      return { ...prev, weeklySlots: slots }
    })
  }

  const handleMentorChange = (mentorId) => {
    const mentor = mentors.find(m => m._id === mentorId)
    setSelectedMentor(mentor)
    setAvailableSlots([])
    setBookingData(prev => ({ ...prev, slot: null }))
    
    // Fetch weekly view for this mentor
    if (mentorId) {
      fetchMentorWeeklyView(mentorId)
    } else {
      setMentorWeeklyView(null)
    }
  }

  const handleDateChange = (date) => {
    setSelectedDate(date)
    if (selectedMentor) {
      fetchSlots(selectedMentor._id, date, bookingData.duration)
    }
  }

  const handleDurationChange = (duration) => {
    setBookingData(prev => ({ ...prev, duration: parseInt(duration) }))
    if (selectedMentor && selectedDate) {
      fetchSlots(selectedMentor._id, selectedDate, duration)
    }
  }

  const handleBookSession = async (e) => {
    e.preventDefault()
    if (!selectedMentor || !bookingData.slot || !bookingData.topic) {
      alert('Please fill all required fields')
      return
    }
    
    try {
      setLoading(true)
      await api.post('/scheduling/bookings', {
        mentorId: selectedMentor._id,
        topic: bookingData.topic,
        startTime: bookingData.slot.startTime,
        duration: bookingData.duration,
        isRecurring: bookingData.isRecurring,
        recurringType: bookingData.isRecurring ? bookingData.recurringType : undefined,
        occurrences: bookingData.isRecurring ? bookingData.occurrences : undefined
      })
      alert('Session booked!')
      setTab('upcoming')
      fetchBookings()
      // Reset
      setSelectedMentor(null)
      setBookingData({ topic: '', duration: 60, slot: null, isRecurring: false, recurringType: 'weekly', occurrences: 4 })
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/scheduling/bookings/${id}`, { status })
      fetchBookings()
      alert(`Booking ${status}`)
    } catch (err) {
      alert('Error updating booking')
    }
  }

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await api.delete(`/scheduling/bookings/${id}`)
      fetchBookings()
      alert('Booking cancelled')
    } catch (err) {
      alert('Error cancelling')
    }
  }

  const handleJoin = (booking) => {
    console.log('Joining session:', booking)
    console.log('Meeting ID:', booking.meetingId)
    
    if (!booking.meetingId) {
      alert('Error: Meeting ID not found. Please contact support.')
      return
    }
    
    // Open Jitsi meeting in a new tab
    const meetingUrl = `https://meet.jit.si/${booking.meetingId}`
    window.open(meetingUrl, '_blank', 'noopener,noreferrer')
  }

  const canJoin = (booking) => {
    if (booking.status !== 'confirmed') return false
    const now = new Date()
    const start = new Date(booking.startTime)
    const end = new Date(booking.endTime)
    const fifteen = new Date(start.getTime() - 15 * 60000)
    return now >= fifteen && now <= end
  }

  const upcoming = bookings.filter(b => new Date(b.startTime) > new Date() && b.status !== 'cancelled')
  const stats = {
    upcoming: upcoming.length,
    completed: bookings.filter(b => b.status === 'completed').length,
    learner: bookings.filter(b => b.learner._id === user._id).length,
    mentor: bookings.filter(b => b.mentor._id === user._id).length
  }

  const formatTime = (date) => new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <div className="scheduling-page">
      <div className="scheduling-container">
        <header className="scheduling-header">
          <h1>📅 Smart Scheduling</h1>
          <p>Intelligent session management with Jitsi integration</p>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🔜</div>
            <div className="stat-value">{stats.upcoming}</div>
            <div className="stat-label">Upcoming</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-value">{stats.learner}</div>
            <div className="stat-label">As Learner</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-value">{stats.mentor}</div>
            <div className="stat-label">As Mentor</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button className={`tab ${tab === 'upcoming' ? 'active' : ''}`} onClick={() => setTab('upcoming')}>
            🔜 Upcoming
          </button>
          <button className={`tab ${tab === 'active' ? 'active' : ''}`} onClick={() => setTab('active')}>
            🎥 Active Sessions
          </button>
          <button className={`tab ${tab === 'book' ? 'active' : ''}`} onClick={() => setTab('book')}>
            ➕ Book Session
          </button>
          {/* Only mentors can set availability */}
          {(user?.role === 'mentor' || user?.role === 'both') && (
            <button className={`tab ${tab === 'availability' ? 'active' : ''}`} onClick={() => setTab('availability')}>
              ⏰ My Availability
            </button>
          )}
        </div>

        <div className="tab-content">
          {/* Upcoming Sessions */}
          {tab === 'upcoming' && (
            <div className="upcoming-view">
              <div className="upcoming-layout">
                {/* Left Side - Session Lists */}
                <div className="sessions-container">
                  <h3>Your Sessions</h3>
                  {loading ? <div className="loading">Loading...</div> : (
                    <>
                      {/* Pending Requests Section */}
                      <div className="sessions-section">
                        {(() => {
                          const pendingBookings = upcoming.filter(b => b.status === 'pending')
                          
                          return (
                            <>
                              <h4 className="section-title">
                                ⏳ Pending Requests ({pendingBookings.length})
                              </h4>
                              {pendingBookings.length > 0 ? (
                                <div className="bookings-list">
                                  {pendingBookings.map(booking => (
                                    <div key={booking._id} className="booking-card pending">
                                      <div className="booking-header">
                                        <h4>{booking.topic}</h4>
                                        <span className="status-badge pending">
                                          ⏳ Pending
                                        </span>
                                      </div>
                                      <div className="booking-body">
                                        <p>📅 {formatDate(booking.startTime)} at {formatTime(booking.startTime)}</p>
                                        <p>
                                          {booking.mentor._id === user._id ? (
                                            <>🎓 Request from <strong>{booking.learner.name}</strong></>
                                          ) : (
                                            <>📚 Waiting for <strong>{booking.mentor.name}</strong> to confirm</>
                                          )}
                                        </p>
                                        <p>⏱️ {booking.duration} minutes</p>
                                        {booking.isRecurring && <span className="recurring-badge">🔁 Recurring</span>}
                                      </div>
                                      <div className="booking-footer">
                                        {booking.mentor._id === user._id && (
                                          <>
                                            <button className="btn-success" onClick={() => handleStatusUpdate(booking._id, 'confirmed')}>
                                              ✓ Confirm
                                            </button>
                                            <button className="btn-danger" onClick={() => handleStatusUpdate(booking._id, 'rejected')}>
                                              ✗ Reject
                                            </button>
                                          </>
                                        )}
                                        <button className="btn-cancel" onClick={() => handleCancel(booking._id)}>
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="empty-state-small">No pending requests</div>
                              )}
                            </>
                          )
                        })()}
                      </div>

                      {/* Confirmed/Booked Sessions Section */}
                      <div className="sessions-section">
                        {(() => {
                          const confirmedBookings = upcoming.filter(b => b.status === 'confirmed')
                          
                          return (
                            <>
                              <h4 className="section-title">
                                ✅ Booked Sessions ({confirmedBookings.length})
                              </h4>
                              {confirmedBookings.length > 0 ? (
                                <div className="bookings-list">
                                  {confirmedBookings.map(booking => (
                                    <div key={booking._id} className="booking-card confirmed">
                                      <div className="booking-header">
                                        <h4>{booking.topic}</h4>
                                        <span className="status-badge confirmed">
                                          ✅ Confirmed
                                        </span>
                                      </div>
                                      <div className="booking-body">
                                        <p>📅 {formatDate(booking.startTime)} at {formatTime(booking.startTime)}</p>
                                        <p>
                                          {booking.mentor._id === user._id ? (
                                            <>🎓 Mentoring <strong>{booking.learner.name}</strong></>
                                          ) : (
                                            <>📚 Learning from <strong>{booking.mentor.name}</strong></>
                                          )}
                                        </p>
                                        <p>⏱️ {booking.duration} minutes</p>
                                        {booking.isRecurring && <span className="recurring-badge">🔁 Recurring</span>}
                                      </div>
                                      <div className="booking-footer">
                                        {canJoin(booking) && (
                                          <button className="btn-primary" onClick={() => handleJoin(booking)}>
                                            🎥 Join Now
                                          </button>
                                        )}
                                        <button className="btn-cancel" onClick={() => handleCancel(booking._id)}>
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="empty-state-small">No confirmed sessions</div>
                              )}
                            </>
                          )
                        })()}
                      </div>

                  {/* Previous/Expired Sessions Section */}
                  <div className="sessions-section">
                    {(() => {
                      const previousSessions = bookings.filter(b => {
                        const sessionEnd = new Date(b.endTime)
                        const now = new Date()
                        return sessionEnd < now || b.status === 'cancelled' || b.status === 'completed' || b.status === 'rejected'
                      }).sort((a, b) => new Date(b.startTime) - new Date(a.startTime)) // Most recent first
                      
                      return (
                        <>
                          <h4 className="section-title">
                            📜 Previous Sessions ({previousSessions.length})
                          </h4>
                          {previousSessions.length > 0 ? (
                            <div className="bookings-list">
                              {previousSessions.map(booking => (
                                <div key={booking._id} className={`booking-card ${booking.status}`}>
                                  <div className="booking-header">
                                    <h4>{booking.topic}</h4>
                                    <span className={`status-badge ${booking.status}`}>
                                      {booking.status === 'completed' && '✅ Completed'}
                                      {booking.status === 'cancelled' && '❌ Cancelled'}
                                      {booking.status === 'rejected' && '🚫 Rejected'}
                                      {booking.status === 'confirmed' && new Date(booking.endTime) < new Date() && '⏱️ Expired'}
                                    </span>
                                  </div>
                                  <div className="booking-body">
                                    <p>📅 {formatDate(booking.startTime)} at {formatTime(booking.startTime)}</p>
                                    <p>
                                      {booking.mentor._id === user._id ? (
                                        <>🎓 Mentored <strong>{booking.learner.name}</strong></>
                                      ) : (
                                        <>📚 Learned from <strong>{booking.mentor.name}</strong></>
                                      )}
                                    </p>
                                    <p>⏱️ {booking.duration} minutes</p>
                                    {booking.isRecurring && <span className="recurring-badge">🔁 Recurring</span>}
                                  </div>
                                  <div className="booking-footer">
                                    {booking.status === 'completed' && (
                                      <button 
                                        className="btn-secondary" 
                                        onClick={() => {
                                          // Navigate to feedback page or open feedback modal
                                          window.location.href = '/feedback'
                                        }}
                                      >
                                        ⭐ Leave Feedback
                                      </button>
                                    )}
                                    <span className="session-date-info">
                                      {new Date(booking.endTime) < new Date() && booking.status !== 'cancelled' && booking.status !== 'rejected' 
                                        ? `Ended ${Math.floor((new Date() - new Date(booking.endTime)) / (1000 * 60 * 60 * 24))} days ago`
                                        : booking.status === 'cancelled' 
                                        ? 'Cancelled by user'
                                        : booking.status === 'rejected'
                                        ? 'Rejected by mentor'
                                        : ''
                                      }
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="empty-state-small">No previous sessions</div>
                          )}
                        </>
                      )
                    })()}
                  </div>

                  {/* Overall Empty State - only show if NO sessions at all */}
                  {bookings.length === 0 && (
                    <div className="empty-state">
                      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📅</div>
                      <div>No sessions found</div>
                      <button 
                        className="btn-primary" 
                        style={{ marginTop: '20px' }}
                        onClick={() => setTab('book')}
                      >
                        Book Your First Session
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right Side - Calendar Summary */}
            <div className="sessions-summary">
              <h3>📊 Session Overview</h3>
              <div className="summary-stats">
                <div className="summary-card pending-summary">
                  <div className="summary-icon">⏳</div>
                  <div className="summary-content">
                    <div className="summary-count">{upcoming.filter(b => b.status === 'pending').length}</div>
                    <div className="summary-label">Pending Requests</div>
                  </div>
                </div>
                <div className="summary-card confirmed-summary">
                  <div className="summary-icon">✅</div>
                  <div className="summary-content">
                    <div className="summary-count">{upcoming.filter(b => b.status === 'confirmed').length}</div>
                    <div className="summary-label">Booked Sessions</div>
                  </div>
                </div>
                <div className="summary-card total-summary">
                  <div className="summary-icon">📅</div>
                  <div className="summary-content">
                    <div className="summary-count">{upcoming.length}</div>
                    <div className="summary-label">Total Upcoming</div>
                  </div>
                </div>
                <div className="summary-card previous-summary">
                  <div className="summary-icon">📜</div>
                  <div className="summary-content">
                    <div className="summary-count">
                      {bookings.filter(b => {
                        const sessionEnd = new Date(b.endTime)
                        return sessionEnd < new Date() || b.status === 'cancelled' || b.status === 'completed' || b.status === 'rejected'
                      }).length}
                    </div>
                    <div className="summary-label">Previous Sessions</div>
                  </div>
                </div>
              </div>

              {/* Debug Info */}
              <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', fontSize: '11px' }}>
                <div>Total Bookings: {bookings.length}</div>
                <div>Upcoming Bookings: {upcoming.length}</div>
                <div>Pending: {upcoming.filter(b => b.status === 'pending').length}</div>
                <div>Confirmed: {upcoming.filter(b => b.status === 'confirmed').length}</div>
                <div>Active/Joinable: {(() => {
                  const now = new Date()
                  return bookings.filter(b => {
                    if (b.status !== 'confirmed') return false
                    const start = new Date(b.startTime)
                    const end = new Date(b.endTime)
                    const joinWindow = new Date(start.getTime() - 15 * 60000)
                    return now >= joinWindow && now <= end
                  }).length
                })()}</div>
                <button 
                  onClick={() => {
                    console.log('All Bookings:', bookings)
                    console.log('Upcoming Bookings:', upcoming)
                    console.log('Booking Statuses:', bookings.map(b => ({ topic: b.topic, status: b.status, startTime: b.startTime })))
                    const now = new Date()
                    const active = bookings.filter(b => {
                      if (b.status !== 'confirmed') return false
                      const start = new Date(b.startTime)
                      const end = new Date(b.endTime)
                      const joinWindow = new Date(start.getTime() - 15 * 60000)
                      return now >= joinWindow && now <= end
                    })
                    console.log('Active/Joinable Sessions:', active)
                    console.log('Previous Sessions:', bookings.filter(b => {
                      const sessionEnd = new Date(b.endTime)
                      return sessionEnd < new Date() || b.status === 'cancelled' || b.status === 'completed' || b.status === 'rejected'
                    }))
                  }}
                  style={{ marginTop: '5px', fontSize: '10px', padding: '5px 10px' }}
                >
                  🐛 Log Bookings to Console
                </button>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <h4>⚡ Quick Actions</h4>
                <button 
                  className="quick-action-btn" 
                  onClick={() => setTab('book')}
                >
                  <span className="action-icon">➕</span>
                  <span className="action-text">Book New Session</span>
                </button>
                {(user?.role === 'mentor' || user?.role === 'both') && (
                  <button 
                    className="quick-action-btn" 
                    onClick={() => setTab('availability')}
                  >
                    <span className="action-icon">⏰</span>
                    <span className="action-text">Update Availability</span>
                  </button>
                )}
              </div>

              {/* Next Session */}
              {upcoming.filter(b => b.status === 'confirmed').length > 0 && (
                <div className="next-session-card">
                  <h4>🎯 Next Session</h4>
                  {(() => {
                    const nextSession = upcoming
                      .filter(b => b.status === 'confirmed')
                      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))[0]
                    
                    return (
                      <div className="next-session-info">
                        <div className="next-session-topic">{nextSession.topic}</div>
                        <div className="next-session-time">
                          📅 {formatDate(nextSession.startTime)}
                        </div>
                        <div className="next-session-time">
                          🕐 {formatTime(nextSession.startTime)}
                        </div>
                        <div className="next-session-with">
                          {nextSession.mentor._id === user._id ? (
                            <>🎓 with {nextSession.learner.name}</>
                          ) : (
                            <>📚 with {nextSession.mentor.name}</>
                          )}
                        </div>
                        {canJoin(nextSession) && (
                          <button 
                            className="btn-primary" 
                            style={{ width: '100%', marginTop: '12px' }}
                            onClick={() => handleJoin(nextSession)}
                          >
                            🎥 Join Now
                          </button>
                        )}
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          </div>
            </div>
          )}

          {/* Active Sessions Tab */}
          {tab === 'active' && (
            <div className="active-view">
              <div className="active-sessions-header">
                <h2>🎥 Active Sessions - Ready to Join</h2>
                <p>Sessions available for joining (15 minutes before start time until session ends)</p>
              </div>

              {(() => {
                const now = new Date()
                const activeSessions = bookings.filter(b => {
                  if (b.status !== 'confirmed') return false
                  const start = new Date(b.startTime)
                  const end = new Date(b.endTime)
                  const joinWindow = new Date(start.getTime() - 15 * 60000) // 15 min before
                  return now >= joinWindow && now <= end
                }).sort((a, b) => new Date(a.startTime) - new Date(b.startTime))

                if (activeSessions.length === 0) {
                  return (
                    <div className="empty-state">
                      <div style={{ fontSize: '72px', marginBottom: '20px' }}>🎥</div>
                      <h3>No Active Sessions</h3>
                      <p>Sessions become available to join 15 minutes before the scheduled start time.</p>
                      <div style={{ marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'center' }}>
                        <button className="btn-primary" onClick={() => setTab('upcoming')}>
                          View Upcoming Sessions
                        </button>
                        <button className="btn-secondary" onClick={() => setTab('book')}>
                          Book New Session
                        </button>
                      </div>
                    </div>
                  )
                }

                return (
                  <div className="active-sessions-grid">
                    {activeSessions.map(booking => {
                      const start = new Date(booking.startTime)
                      const end = new Date(booking.endTime)
                      const isLive = now >= start && now <= end
                      const minutesUntilStart = Math.floor((start - now) / (1000 * 60))
                      const minutesUntilEnd = Math.floor((end - now) / (1000 * 60))
                      
                      return (
                        <div key={booking._id} className="active-session-card">
                          <div className="active-session-status">
                            {isLive ? (
                              <span className="status-live">🔴 LIVE NOW</span>
                            ) : (
                              <span className="status-starting">⏰ Starting in {minutesUntilStart} min</span>
                            )}
                          </div>

                          <div className="active-session-content">
                            <h3>{booking.topic}</h3>
                            
                            <div className="session-details">
                              <div className="detail-item">
                                <span className="detail-icon">📅</span>
                                <span>{formatDate(booking.startTime)}</span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-icon">🕐</span>
                                <span>{formatTime(booking.startTime)}</span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-icon">⏱️</span>
                                <span>{booking.duration} minutes</span>
                              </div>
                              <div className="detail-item">
                                <span className="detail-icon">
                                  {booking.mentor._id === user._id ? '🎓' : '📚'}
                                </span>
                                <span>
                                  {booking.mentor._id === user._id ? (
                                    <>Mentoring <strong>{booking.learner.name}</strong></>
                                  ) : (
                                    <>Learning from <strong>{booking.mentor.name}</strong></>
                                  )}
                                </span>
                              </div>
                            </div>

                            <div className="meeting-id-box">
                              <span className="meeting-id-label">Meeting ID:</span>
                              <code className="meeting-id-value">{booking.meetingId}</code>
                            </div>

                            {isLive && (
                              <div className="time-warning">
                                ⚠️ Session ends in {minutesUntilEnd} minutes!
                              </div>
                            )}
                          </div>

                          <div className="active-session-actions">
                            <button 
                              className="btn-join-huge" 
                              onClick={() => handleJoin(booking)}
                            >
                              🎥 {isLive ? 'Join Live Session Now' : 'Join Session'}
                            </button>
                            <div className="session-countdown">
                              {isLive 
                                ? `🔴 Live - ${minutesUntilEnd} min remaining`
                                : `Starts in ${minutesUntilStart} minutes`
                              }
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })()}
            </div>
          )}

          {/* Book Session */}
          {tab === 'book' && (
            <div className="book-view">
              <div className="book-layout">
                {/* Left Side - Booking Form */}
                <div className="booking-form-section">
                  <h3>Book a Session</h3>
                  <form onSubmit={handleBookSession} className="booking-form">
                {/* Mentor Select */}
                <div className="form-group">
                  <label>Select Mentor *</label>
                  <select
                    value={selectedMentor?._id || ''}
                    onChange={(e) => handleMentorChange(e.target.value)}
                    required
                  >
                    <option value="">Choose a mentor...</option>
                    {mentors.map(m => (
                      <option key={m._id} value={m._id}>
                        {m.name} {m.rating ? `⭐ ${m.rating.toFixed(1)}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedMentor && (
                  <>
                    {/* Topic */}
                    <div className="form-group">
                      <label>Session Topic *</label>
                      <input
                        type="text"
                        value={bookingData.topic}
                        onChange={(e) => setBookingData(prev => ({ ...prev, topic: e.target.value }))}
                        placeholder="e.g., React Hooks Deep Dive"
                        required
                      />
                    </div>

                    {/* Duration */}
                    <div className="form-group">
                      <label>Duration *</label>
                      <select
                        value={bookingData.duration}
                        onChange={(e) => handleDurationChange(e.target.value)}
                      >
                        {DURATIONS.map(d => (
                          <option key={d} value={d}>{d} minutes</option>
                        ))}
                      </select>
                    </div>

                    {/* Date */}
                    <div className="form-group">
                      <label>Select Date *</label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    {/* Time Slots */}
                    {selectedDate && (
                      <div className="form-group">
                        <label>Available Time Slots *</label>
                        
                        {/* Show mentor's availability time ranges */}
                        {mentorWeeklyView && (() => {
                          const selectedDay = new Date(selectedDate).getDay()
                          const daySlots = mentorWeeklyView.availability.weeklySlots?.filter(s => s.day === selectedDay) || []
                          
                          if (daySlots.length > 0) {
                            return (
                              <div className="availability-info">
                                <div className="availability-label">
                                  🕐 Mentor's Available Hours:
                                </div>
                                <div className="availability-ranges">
                                  {daySlots.map((slot, idx) => (
                                    <span key={idx} className="time-range-badge">
                                      {slot.startTime} - {slot.endTime}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )
                          }
                          return null
                        })()}
                        
                        <div className="slots-grid">
                          {(() => {
                            // Use availableSlots from API if available, otherwise generate from weekly view
                            let slotsToShow = availableSlots
                            
                            // If API didn't return slots but we have weekly view, generate slots client-side
                            if (slotsToShow.length === 0 && mentorWeeklyView && selectedDate && selectedMentor) {
                              const selectedDay = new Date(selectedDate).getDay()
                              const daySlots = mentorWeeklyView.availability.weeklySlots?.filter(s => s.day === selectedDay) || []
                              const duration = bookingData.duration
                              const now = new Date()
                              const generatedSlots = []
                              
                              // Get bookings for selected date
                              const dayBookings = mentorWeeklyView.bookings.filter(b => {
                                const bDate = new Date(b.startTime)
                                const selDate = new Date(selectedDate)
                                return bDate.getFullYear() === selDate.getFullYear() &&
                                       bDate.getMonth() === selDate.getMonth() &&
                                       bDate.getDate() === selDate.getDate()
                              })
                              
                              daySlots.forEach(slot => {
                                const [startH, startM] = slot.startTime.split(':').map(Number)
                                const [endH, endM] = slot.endTime.split(':').map(Number)
                                
                                let current = new Date(selectedDate)
                                current.setHours(startH, startM, 0, 0)
                                
                                const slotEnd = new Date(selectedDate)
                                slotEnd.setHours(endH, endM, 0, 0)
                                
                                while (current.getTime() + duration * 60000 <= slotEnd.getTime()) {
                                  const sessionEnd = new Date(current.getTime() + duration * 60000)
                                  
                                  // Check if booked
                                  const isBooked = dayBookings.some(b => {
                                    const bStart = new Date(b.startTime)
                                    const bEnd = new Date(b.endTime)
                                    return (current < bEnd && sessionEnd > bStart)
                                  })
                                  
                                  const isPast = current < now
                                  
                                  // Add all slots (both available and booked)
                                  generatedSlots.push({
                                    startTime: new Date(current),
                                    endTime: new Date(sessionEnd),
                                    isBooked,
                                    isPast
                                  })
                                  
                                  // Move to next slot (no buffer time)
                                  current = new Date(current.getTime() + duration * 60000)
                                }
                              })
                              
                              slotsToShow = generatedSlots
                            }
                            
                            if (slotsToShow.length === 0) {
                              return <p className="no-slots">No slots available. Try another date.</p>
                            }
                            
                            return slotsToShow.map((slot, idx) => {
                              const isSelected = bookingData.slot && Math.abs(new Date(bookingData.slot.startTime) - new Date(slot.startTime)) < 1000
                              const isAvailable = !slot.isBooked && !slot.isPast
                              
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  className={`slot-btn ${isSelected ? 'selected' : ''} ${slot.isBooked ? 'booked' : ''} ${slot.isPast ? 'past' : ''}`}
                                  onClick={() => {
                                    if (isAvailable) {
                                      setBookingData(prev => ({ ...prev, slot }))
                                    }
                                  }}
                                  disabled={!isAvailable}
                                  title={slot.isBooked ? 'Booked' : slot.isPast ? 'Past' : 'Available'}
                                >
                                  {formatTime(slot.startTime)}
                                  {slot.isBooked && <span className="booked-badge">🔴</span>}
                                </button>
                              )
                            })
                          })()}
                        </div>
                      </div>
                    )}

                    {/* Recurring */}
                    <div className="form-group checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          checked={bookingData.isRecurring}
                          onChange={(e) => setBookingData(prev => ({ ...prev, isRecurring: e.target.checked }))}
                        />
                        <span>🔁 Make this recurring</span>
                      </label>
                    </div>

                    {bookingData.isRecurring && (
                      <div className="recurring-options">
                        <div className="form-group">
                          <label>Frequency</label>
                          <select
                            value={bookingData.recurringType}
                            onChange={(e) => setBookingData(prev => ({ ...prev, recurringType: e.target.value }))}
                          >
                            <option value="weekly">Weekly</option>
                            <option value="biweekly">Bi-weekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Sessions</label>
                          <select
                            value={bookingData.occurrences}
                            onChange={(e) => setBookingData(prev => ({ ...prev, occurrences: parseInt(e.target.value) }))}
                          >
                            {[2, 4, 6, 8, 10, 12].map(n => (
                              <option key={n} value={n}>{n} sessions</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    <button type="submit" className="btn-primary btn-book" disabled={loading}>
                      {loading ? 'Booking...' : '📅 Book Session'}
                    </button>
                  </>
                )}
              </form>
            </div>

            {/* Right Side - Availability View */}
            {selectedMentor && mentorWeeklyView && (
              <div className="weekly-view-section">
                <h3>📅 {selectedMentor.name}'s Availability</h3>
                
                {/* If date is selected, show detailed slots for that day */}
                {selectedDate ? (
                  <div className="detailed-day-view">
                    <div className="selected-date-header">
                      <h4>{new Date(selectedDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</h4>
                    </div>
                    
                    <div className="all-time-slots">
                      {(() => {
                        const selectedDay = new Date(selectedDate).getDay()
                        const daySlots = mentorWeeklyView.availability.weeklySlots?.filter(s => s.day === selectedDay) || []
                        
                        if (daySlots.length === 0) {
                          return <div className="no-availability">No availability for this day</div>
                        }
                        
                        // Get bookings for selected date
                        const dayBookings = mentorWeeklyView.bookings.filter(b => {
                          const bDate = new Date(b.startTime)
                          const selDate = new Date(selectedDate)
                          return bDate.getFullYear() === selDate.getFullYear() &&
                                 bDate.getMonth() === selDate.getMonth() &&
                                 bDate.getDate() === selDate.getDate()
                        })
                        
                        const duration = bookingData.duration
                        const now = new Date()
                        
                        // Group slots by availability blocks
                        return (
                          <div className="availability-blocks">
                            {daySlots.map((availabilitySlot, blockIdx) => {
                              const [startH, startM] = availabilitySlot.startTime.split(':').map(Number)
                              const [endH, endM] = availabilitySlot.endTime.split(':').map(Number)
                              
                              let current = new Date(selectedDate)
                              current.setHours(startH, startM, 0, 0)
                              
                              const slotEnd = new Date(selectedDate)
                              slotEnd.setHours(endH, endM, 0, 0)
                              
                              const blockSlots = []
                              
                              // Generate slots within this availability block
                              while (current.getTime() + duration * 60000 <= slotEnd.getTime()) {
                                const sessionEnd = new Date(current.getTime() + duration * 60000)
                                
                                // Check if booked
                                const isBooked = dayBookings.some(b => {
                                  const bStart = new Date(b.startTime)
                                  const bEnd = new Date(b.endTime)
                                  return (current < bEnd && sessionEnd > bStart)
                                })
                                
                                const isPast = current < now
                                
                                blockSlots.push({
                                  startTime: new Date(current),
                                  endTime: new Date(sessionEnd),
                                  isBooked,
                                  isPast,
                                  booking: isBooked ? dayBookings.find(b => {
                                    const bStart = new Date(b.startTime)
                                    return Math.abs(bStart - current) < 60000
                                  }) : null
                                })
                                
                                // Move to next slot (no buffer time)
                                current = new Date(current.getTime() + duration * 60000)
                              }
                              
                              if (blockSlots.length === 0) return null
                              
                              return (
                                <div key={blockIdx} className="availability-block">
                                  <div className="block-header">
                                    <span className="block-time-range">
                                      🕐 {availabilitySlot.startTime} - {availabilitySlot.endTime}
                                    </span>
                                    <span className="block-count">
                                      {blockSlots.length} slot{blockSlots.length !== 1 ? 's' : ''}
                                    </span>
                                  </div>
                                  <div className="slots-timeline">
                                    {blockSlots.map((slot, idx) => {
                                      const isSelected = bookingData.slot && 
                                        Math.abs(new Date(bookingData.slot.startTime) - slot.startTime) < 1000
                                      
                                      return (
                                        <div 
                                          key={idx} 
                                          className={`timeline-slot ${slot.isBooked ? 'booked' : 'available'} ${slot.isPast ? 'past' : ''} ${isSelected ? 'selected' : ''} ${!slot.isBooked && !slot.isPast ? 'clickable' : ''}`}
                                          onClick={() => {
                                            if (!slot.isBooked && !slot.isPast) {
                                              setBookingData(prev => ({ ...prev, slot }))
                                              // Scroll to the booking form
                                              document.querySelector('.booking-form-section')?.scrollIntoView({ 
                                                behavior: 'smooth', 
                                                block: 'start' 
                                              })
                                            }
                                          }}
                                          style={{ cursor: (!slot.isBooked && !slot.isPast) ? 'pointer' : 'default' }}
                                        >
                                          <div className="slot-time-label">
                                            {slot.startTime.toLocaleTimeString('en-US', { 
                                              hour: '2-digit', 
                                              minute: '2-digit',
                                              hour12: true 
                                            })}
                                          </div>
                                          <div className="slot-status-bar">
                                            <div className={`status-indicator ${slot.isBooked ? 'booked' : 'available'}`}>
                                              {slot.isBooked ? '🔴 Booked' : isSelected ? '✅ Selected' : '🟢 Available'}
                                            </div>
                                            {slot.isBooked && slot.booking && (
                                              <div className="booking-info">
                                                <span className="booking-learner">👤 {slot.booking.learner.name}</span>
                                                <span className="booking-topic">📚 {slot.booking.topic}</span>
                                                {/* Show Join button if user is participant and session is joinable */}
                                                {(slot.booking.mentor._id === user._id || slot.booking.learner._id === user._id) && 
                                                 canJoin(slot.booking) && (
                                                  <button 
                                                    className="join-session-btn-mini"
                                                    onClick={(e) => {
                                                      e.stopPropagation()
                                                      handleJoin(slot.booking)
                                                    }}
                                                  >
                                                    🎥 Join Now
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                            {!slot.isBooked && !slot.isPast && (
                                              <div className="click-hint">Click to select</div>
                                            )}
                                          </div>
                                          {slot.isPast && <div className="past-overlay">Past</div>}
                                          {isSelected && <div className="selected-overlay">✓</div>}
                                        </div>
                                      )
                                    })}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                ) : (
                  /* Weekly overview when no date selected */
                  <>
                    <div className="week-hint">👆 Select a date to see detailed time slots</div>
                    <div className="weekly-calendar">
                      {DAYS.map((day, dayIndex) => {
                        const daySlots = mentorWeeklyView.availability.weeklySlots?.filter(s => s.day === dayIndex) || []
                        const today = new Date()
                        const targetDate = new Date(today)
                        targetDate.setDate(today.getDate() + ((dayIndex - today.getDay() + 7) % 7))
                        
                        const dayBookings = mentorWeeklyView.bookings.filter(b => {
                          const bDate = new Date(b.startTime)
                          return bDate.getDay() === dayIndex && 
                                 bDate >= today &&
                                 bDate < new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
                        })

                        const isPast = targetDate < new Date(today.setHours(0, 0, 0, 0))

                        return (
                          <div key={dayIndex} className={`day-column ${isPast ? 'past-day' : ''}`}>
                            <div className="day-header">
                              <div className="day-name">{day.substring(0, 3)}</div>
                              <div className="day-date">{targetDate.getDate()}</div>
                            </div>
                            
                            <div className="day-slots">
                              {daySlots.length === 0 ? (
                                <div className="no-availability">No slots</div>
                              ) : (
                                daySlots.map((slot, slotIdx) => {
                                  const [startH, startM] = slot.startTime.split(':').map(Number)
                                  const [endH, endM] = slot.endTime.split(':').map(Number)
                                  const duration = 60
                                  
                                  const slotStart = startH * 60 + startM
                                  const slotEnd = endH * 60 + endM
                                  const totalMinutes = slotEnd - slotStart
                                  const totalSlots = Math.floor(totalMinutes / duration)
                                  
                                  const bookedCount = dayBookings.filter(b => {
                                    const bStart = new Date(b.startTime)
                                    const bHour = bStart.getHours()
                                    const bMin = bStart.getMinutes()
                                    const bStartMin = bHour * 60 + bMin
                                    return bStartMin >= slotStart && bStartMin < slotEnd
                                  }).length
                                  
                                  const availableCount = totalSlots - bookedCount
                                  const percentBooked = totalSlots > 0 ? (bookedCount / totalSlots) * 100 : 0

                                  return (
                                    <div key={slotIdx} className="time-slot-info">
                                      <div className="slot-time">
                                        {slot.startTime} - {slot.endTime}
                                      </div>
                                      <div className="slot-stats">
                                        <div className="stat-bar">
                                          <div 
                                            className="stat-bar-fill booked" 
                                            style={{ width: `${percentBooked}%` }}
                                          ></div>
                                          <div 
                                            className="stat-bar-fill available" 
                                            style={{ width: `${100 - percentBooked}%` }}
                                          ></div>
                                        </div>
                                        <div className="slot-counts">
                                          <span className="booked-count">🔴 {bookedCount}</span>
                                          <span className="available-count">🟢 {availableCount}</span>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                })
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    
                    <div className="calendar-legend">
                      <div className="legend-item">
                        <span className="legend-dot booked"></span>
                        <span>Booked</span>
                      </div>
                      <div className="legend-item">
                        <span className="legend-dot available"></span>
                        <span>Available</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
            </div>
          )}

          {/* Availability */}
          {tab === 'availability' && (
            <div className="availability-view">
              <h3>Set Your Availability</h3>
              <form onSubmit={handleSaveAvailability} className="availability-form">
                <div className="form-group">
                  <label>Buffer Time (minutes)</label>
                  <input
                    type="number"
                    value={availability.bufferMinutes}
                    onChange={(e) => setAvailability(prev => ({ ...prev, bufferMinutes: parseInt(e.target.value) }))}
                    min="0"
                    max="60"
                  />
                </div>

                {DAYS.map((day, dayIndex) => {
                  const daySlots = availability.weeklySlots.filter(s => s.day === dayIndex)
                  return (
                    <div key={dayIndex} className="day-section">
                      <h4>{day}</h4>
                      {daySlots.map((slot, idx) => {
                        const globalIndex = availability.weeklySlots.findIndex(s => s === slot)
                        return (
                          <div key={idx} className="time-slot">
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={(e) => updateSlot(globalIndex, 'startTime', e.target.value)}
                            />
                            <span>to</span>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={(e) => updateSlot(globalIndex, 'endTime', e.target.value)}
                            />
                            <button type="button" className="btn-remove" onClick={() => removeSlot(globalIndex)}>
                              ✕
                            </button>
                          </div>
                        )
                      })}
                      <button type="button" className="btn-add" onClick={() => addSlot(dayIndex)}>
                        + Add Slot
                      </button>
                    </div>
                  )
                })}

                <button type="submit" className="btn-primary">
                  💾 Save Availability
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Scheduling
