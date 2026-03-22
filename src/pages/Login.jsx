import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import './Login.css'

const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Check if user needs to change password (first login)
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { username, password } = formData
      const response = await authAPI.login(username, password)

      if (response.success) {
        // Check if password change is required
        if (response.requiresPasswordChange) {
          setNeedsPasswordChange(true)
          setLoading(false)
          return
        }

        // Successful login - navigate based on role
        setLoading(false)
        if (response.user.role === 'admin') {
          navigate('/admin')
        } else {
          navigate('/dashboard')
        }
      }
    } catch (error) {
      setError(error.message || 'Invalid username or password')
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setError('')

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    try {
      const response = await authAPI.changePassword(formData.username, newPassword)
      
      if (response.success) {
        // Try to login again with new password
        const loginResponse = await authAPI.login(formData.username, newPassword)
        
        if (loginResponse.success && loginResponse.user) {
          // Navigate based on role
          if (loginResponse.user.role === 'admin') {
            navigate('/admin')
          } else {
            navigate('/dashboard')
          }
        }
      }
    } catch (error) {
      setError(error.message || 'Failed to change password')
    }
  }

  // Check if user is already logged in
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await authAPI.verify()
        if (response.success && response.user) {
          // User is already logged in, redirect
          if (response.user.role === 'admin') {
            navigate('/admin')
          } else {
            navigate('/dashboard')
          }
        }
      } catch (error) {
        // Not logged in, stay on login page
      }
    }
    checkAuth()
  }, [navigate])

  if (needsPasswordChange) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-card">
            <div className="login-header">
              <h1>Change Password</h1>
              <p>You must change your password before continuing</p>
            </div>
            
            <form onSubmit={handlePasswordChange} className="login-form">
              <div className="form-group">
                <label htmlFor="newPassword">New Password *</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 characters)"
                  required
                  minLength="6"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  minLength="6"
                />
              </div>

              {error && <div className="error-message">{error}</div>}

              <button type="submit" className="login-btn">
                Change Password
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-section">
              <img src="/mahindra-logo.png" alt="Mahindra Tractors" className="login-logo" />
            </div>
            <h1>Commonwealth Tractors</h1>
            <p>Sales App Login</p>
          </div>
          
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="username">Username / Mobile Number *</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter username or mobile number"
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Enter password"
                required
              />
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <div className="login-footer">
              <p>Forgot password? Contact your administrator</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login
