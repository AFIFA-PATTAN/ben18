import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const GoogleAuthSuccess = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setUserFromToken } = useAuth()
  const [error, setError] = useState(null)
  const [status, setStatus] = useState('Initializing...')

  useEffect(() => {
    const handleGoogleAuth = async () => {
      try {
        const token = searchParams.get('token')
        
        console.log('=== GOOGLE AUTH DEBUG ===')
        console.log('1. Token received:', token ? 'Yes ✅' : 'No ❌')
        console.log('2. Token value:', token ? token.substring(0, 50) + '...' : 'null')
        console.log('3. Current URL:', window.location.href)
        
        setStatus('Token extracted from URL...')
        
        if (!token) {
          console.error('❌ No token found in URL')
          setError('No authentication token received')
          setStatus('No token found')
          setTimeout(() => {
            navigate('/login?error=no_token', { replace: true })
          }, 2000)
          return
        }

        console.log('4. Storing token and fetching user data...')
        setStatus('Storing token and fetching user data...')
        
        // Set user from token
        const result = await setUserFromToken(token)
        
        console.log('5. setUserFromToken result:', result)
        
        if (result && result.success) {
          console.log('6. ✅ Authentication successful!')
          console.log('7. About to navigate to /profile')
          setStatus('Success! Redirecting to profile...')
          
          // Direct navigation without setTimeout
          console.log('8. Calling navigate("/profile")...')
          navigate('/profile', { replace: true })
          
          // Also try window.location as backup
          setTimeout(() => {
            if (window.location.pathname === '/auth/google/success') {
              console.log('9. Navigation didn\'t work, trying window.location.href')
              window.location.href = '/profile'
            }
          }, 1000)
        } else {
          console.error('6. ❌ Failed to authenticate with token. Result:', result)
          setError('Authentication failed. Please try again.')
          setStatus('Authentication failed')
          setTimeout(() => {
            navigate('/login?error=authentication_failed', { replace: true })
          }, 2000)
        }
      } catch (err) {
        console.error('❌ Google auth error:', err)
        console.error('Error details:', err.message, err.stack)
        setError('An error occurred during authentication')
        setStatus('Error: ' + err.message)
        setTimeout(() => {
          navigate('/login?error=auth_error', { replace: true })
        }, 2000)
      }
    }

    console.log('GoogleAuthSuccess component mounted')
    handleGoogleAuth()
  }, [])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      background: '#0E0E0E',
      color: '#00FF8C',
      fontFamily: 'Inter, sans-serif',
      flexDirection: 'column',
      padding: '20px'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '600px' }}>
        {error ? (
          <>
            <h2 style={{ color: '#FF0055', marginBottom: '20px' }}>❌ {error}</h2>
            <p>Redirecting to login...</p>
          </>
        ) : (
          <>
            <h2 style={{ marginBottom: '20px' }}>🔄 Authenticating...</h2>
            <p style={{ marginBottom: '30px' }}>Please wait while we complete your sign-in</p>
            <div style={{ 
              marginTop: '20px',
              fontSize: '14px',
              color: '#00CCFF',
              padding: '15px',
              background: 'rgba(0, 204, 255, 0.1)',
              borderRadius: '8px',
              border: '1px solid rgba(0, 204, 255, 0.3)'
            }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>Status:</strong> {status}
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '15px' }}>
                💡 Tip: Open browser console (F12) to see detailed logs
              </div>
            </div>
            
            {status.includes('Success') && (
              <button
                onClick={() => {
                  console.log('Manual navigation triggered')
                  window.location.href = '/profile'
                }}
                style={{
                  marginTop: '30px',
                  padding: '12px 30px',
                  background: '#00FF8C',
                  color: '#0E0E0E',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = '#00CCFF'}
                onMouseOut={(e) => e.target.style.background = '#00FF8C'}
              >
                Click here if not redirected
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default GoogleAuthSuccess
