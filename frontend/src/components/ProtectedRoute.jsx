import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: '#0E0E0E',
        color: '#00FF8C',
        fontSize: '1.2rem'
      }}>
        <div className="omnitrix pulse" style={{marginRight: '12px'}}>
          <div className="core"></div>
        </div>
        Loading...
      </div>
    )
  }

  return user ? children : <Navigate to="/login" />
}

export default ProtectedRoute
