import React, { createContext, useState, useContext, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      getUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const getUser = async () => {
    try {
      const res = await api.get('/auth/me')
      setUser(res.data.data)
    } catch (error) {
      console.error('Get user failed:', error)
      logout()
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password })
      const { token: newToken, user: userData } = res.data
      
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      }
    }
  }

  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData)
      const { token: newToken, user: newUser } = res.data
      
      localStorage.setItem('token', newToken)
      setToken(newToken)
      setUser(newUser)
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put('/auth/profile', profileData)
      setUser(res.data.data)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Profile update failed' 
      }
    }
  }

  const setUserFromToken = async (newToken) => {
    try {
      // Store token
      localStorage.setItem('token', newToken)
      setToken(newToken)
      
      // Fetch user data with the new token
      const res = await api.get('/auth/me')
      setUser(res.data.data)
      
      return { success: true }
    } catch (error) {
      console.error('Failed to get user from token:', error)
      logout()
      return { success: false }
    }
  }

  const value = {
    user,
    setUser,
    login,
    register,
    logout,
    updateProfile,
    setUserFromToken,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
