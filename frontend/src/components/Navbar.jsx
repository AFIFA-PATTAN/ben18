import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Don't show navbar on home, login, or signup pages
  if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/signup') {
    return null
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <div className="omnitrix-small"></div>
          <span>GreyMatter Connect</span>
        </Link>

        {user && (
          <>
            <div className="navbar-links">
              <Link 
                to="/profile" 
                className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                Profile
              </Link>
              <Link 
                to="/peers" 
                className={`nav-link ${location.pathname === '/peers' ? 'active' : ''}`}
              >
                Peers
              </Link>
              <Link 
                to="/sessions" 
                className={`nav-link ${location.pathname === '/sessions' ? 'active' : ''}`}
              >
                Sessions
              </Link>
              <Link 
                to="/scheduling" 
                className={`nav-link ${location.pathname === '/scheduling' ? 'active' : ''}`}
              >
                Scheduling
              </Link>
              <Link 
                to="/skill-recommender" 
                className={`nav-link ${location.pathname === '/skill-recommender' ? 'active' : ''}`}
              >
               AI Match
              </Link>
              <Link 
                to="/feedback" 
                className={`nav-link ${location.pathname === '/feedback' ? 'active' : ''}`}
              >
                Feedback
              </Link>
              <Link 
                to="/chat" 
                className={`nav-link ${location.pathname === '/chat' ? 'active' : ''}`}
              >
                Chat
              </Link>
              <Link 
                to="/notifications" 
                className={`nav-link ${location.pathname === '/notifications' ? 'active' : ''}`}
              >
                Notifications
              </Link>
            </div>

            <div className="navbar-user">
              <div className="user-avatar">
                {user.avatar ? (
                  <img 
                    src={`/src/ProfilePics/${user.avatar}`} 
                    alt={user.name}
                    className="user-avatar-image"
                  />
                ) : (
                  user.name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <span className="user-name">{user.name}</span>
              <button className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
