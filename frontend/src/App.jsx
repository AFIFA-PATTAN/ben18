import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { SocketProvider } from './contexts/SocketContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Chat from './pages/Chat'
import Peers from './pages/Peers'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Sessions from './pages/Sessions'
import Feedback from './pages/Feedback'
import Scheduling from './pages/Scheduling'
import SkillRecommender from './pages/SkillRecommender'
import GoogleAuthSuccess from './pages/GoogleAuthSuccess'

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/auth/google/success" element={<GoogleAuthSuccess />} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/peers" element={<ProtectedRoute><Peers /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/sessions" element={<ProtectedRoute><Sessions /></ProtectedRoute>} />
            <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
            <Route path="/scheduling" element={<ProtectedRoute><Scheduling /></ProtectedRoute>} />
            <Route path="/skill-recommender" element={<ProtectedRoute><SkillRecommender /></ProtectedRoute>} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
