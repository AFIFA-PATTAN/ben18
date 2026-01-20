import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithGoogle } from '../config/firebase'
import api from '../utils/api'
import './Login.css'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  })
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, setUser } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await login(formData.email, formData.password)
    
    if (result.success) {
      navigate('/profile')
    } else {
      setError(result.message)
    }
    
    setLoading(false)
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setGoogleLoading(true)

    try {
      // Redirect to backend OAuth endpoint
      // Backend will handle the OAuth flow and redirect back
      await signInWithGoogle()
    } catch (error) {
      console.error('Google sign-in error:', error)
      setError('Failed to initiate Google sign-in')
      setGoogleLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="omnitrix-bg" aria-hidden="true"></div>

      <div className="stage" role="main" aria-labelledby="login-heading">
        <section className="visual" aria-hidden="false">
          <div className="streaks" aria-hidden="true"></div>
          <header className="brand" role="banner">
            <div className="logo" aria-hidden="false">
              <div className="sig" aria-hidden="true">GreyMatter Connect</div>
            </div>
            <p className="tagline">Empowering Peer Learning — The GreyMatter Way</p>
          </header>
        </section>

        <main className="login-area" aria-labelledby="login-heading">
          <article className="card" role="article">
            <h1 id="login-heading">
              <span className="emoji">👽</span> Welcome Back
            </h1>
            <p className="lead">Log in to continue your learning mission.</p>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="input">
                <label htmlFor="email">Email or Username</label>
                <input 
                  id="email" 
                  name="email" 
                  type="email" 
                  placeholder="you@greymatter.org" 
                  required 
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="input">
                <label htmlFor="password">Password</label>
                <input 
                  id="password" 
                  name="password" 
                  type="password" 
                  placeholder="••••••••" 
                  required 
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div className="row">
                <div className="remember">
                  <input 
                    id="remember" 
                    type="checkbox" 
                    name="remember"
                    checked={formData.remember}
                    onChange={handleChange}
                  />
                  <label htmlFor="remember">Remember me</label>
                </div>
                <div className="forgot">
                  <a href="#" title="Reset password">Forgot password?</a>
                </div>
              </div>

              <button className="btn-login" type="submit" disabled={loading}>
                <span>{loading ? 'Logging in...' : 'Activate Omnitrix — Log In'}</span>
              </button>

              <div className="divider" role="separator">— OR —</div>

              <button 
                type="button"
                onClick={handleGoogleSignIn}
                className="btn-google"
                disabled={googleLoading}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                  <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
                  <path d="M3.964 10.712c-.18-.54-.282-1.117-.282-1.71 0-.593.102-1.17.282-1.71V4.96H.957C.347 6.175 0 7.55 0 9.002c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                  <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.428 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
                </svg>
                <span>{googleLoading ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              <div className="signup-link">
                Don't have an account? <Link to="/signup" title="Join GreyMatter Connect">Join the Network</Link>
              </div>
            </form>
          </article>
        </main>
      </div>
    </div>
  )
}

export default Login
