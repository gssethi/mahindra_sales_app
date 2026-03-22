import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { dashboardAPI, authAPI, getCurrentUser } from '../services/api'
import './Dashboard.css'

const Dashboard = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [monthlyMetrics, setMonthlyMetrics] = useState({
    new_customers: 0,
    enquiries: 0,
    tractors_sold: 0
  })
  const [followUpsToday, setFollowUpsToday] = useState([])

  useEffect(() => {
    // Get current user
    const currentUser = getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    setUser(currentUser)

    // Load dashboard data
    loadDashboardData()
  }, [navigate])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const data = await dashboardAPI.getData()
      
      console.log('Dashboard API response:', data)
      console.log('Monthly metrics from API:', data?.monthlyMetrics)
      
      if (data && data.monthlyMetrics) {
        console.log('Setting metrics to:', data.monthlyMetrics)
        setMonthlyMetrics({
          new_customers: data.monthlyMetrics.new_customers || 0,
          enquiries: data.monthlyMetrics.enquiries || 0,
          tractors_sold: data.monthlyMetrics.tractors_sold || 0
        })
        
        // Format follow-ups
        const formattedFollowUps = (data.followUpsToday || []).map(fu => {
          const followUpDate = fu.follow_up_date ? new Date(fu.follow_up_date) : null
          const isToday = followUpDate && followUpDate.toDateString() === new Date().toDateString()
          const dateLabel = isToday 
            ? 'Today' 
            : followUpDate 
              ? followUpDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
              : ''
          
          return {
            id: fu.id,
            enquiry_id: fu.enquiry_id,
            customerName: `${fu.first_name || ''} ${fu.middle_name || ''} ${fu.last_name || ''}`.trim(),
            enquiryType: fu.enquiry_type || 'N/A',
            followUpTime: fu.follow_up_time 
              ? new Date(`2000-01-01T${fu.follow_up_time}`).toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit',
                  hour12: true 
                })
              : '',
            followUpDate: dateLabel,
            status: fu.status
          }
        })
        setFollowUpsToday(formattedFollowUps)
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      // If unauthorized, redirect to login
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    authAPI.logout()
    navigate('/login')
  }

  const handleAddExistingOwner = () => {
    navigate('/add-existing-owner')
  }

  const handleAddEnquiry = () => {
    navigate('/new-enquiry')
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <div className="mahindra-logo">
              <img src="/mahindra-logo.png" alt="Mahindra Tractors" />
            </div>
            <div className="welcome-section">
              <h1 className="welcome-title">Welcome back, {user?.name || 'User'}!</h1>
              <p className="welcome-subtitle">{user?.role === 'admin' ? 'Administrator' : 'Field Salesman'}</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="menu-container">
              <button 
                className="hamburger-btn"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Menu"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {menuOpen ? (
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  ) : (
                    <path d="M3 12H21M3 6H21M3 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  )}
                </svg>
              </button>
              {menuOpen && (
                <>
                  <div className="menu-overlay" onClick={() => setMenuOpen(false)}></div>
                  <div className="menu-dropdown">
                    <button 
                      className="menu-item" 
                      onClick={() => {
                        setMenuOpen(false)
                        alert('Profile page will be implemented')
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>Profile</span>
                    </button>
                    <button 
                      className="menu-item" 
                      onClick={() => {
                        setMenuOpen(false)
                        handleLogout()
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Monthly Metrics */}
        <section className="metrics-section">
          <h2 className="section-title">Monthly Metrics</h2>
          <div className="metrics-grid">
            <div className="metric-card clickable" onClick={() => navigate('/customers')}>
              <div className="metric-icon customers">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="metric-content">
                <p className="metric-label">Customers Added</p>
                <p className="metric-value">{loading ? '...' : monthlyMetrics.new_customers}</p>
              </div>
              <div className="metric-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <div className="metric-card clickable" onClick={() => navigate('/enquiries')}>
              <div className="metric-icon enquiries">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="metric-content">
                <p className="metric-label">Enquiries</p>
                <p className="metric-value">{loading ? '...' : monthlyMetrics.enquiries}</p>
              </div>
              <div className="metric-arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon tractors">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 17H4C3.46957 17 2.96086 16.7893 2.58579 16.4142C2.21071 16.0391 2 15.5304 2 15V11C2 10.4696 2.21071 9.96086 2.58579 9.58579C2.96086 9.21071 3.46957 9 4 9H5L8 5H13L16 9H20C20.5304 9 21.0391 9.21071 21.4142 9.58579C21.7893 9.96086 22 10.4696 22 11V15C22 15.5304 21.7893 16.0391 21.4142 16.4142C21.0391 16.7893 20.5304 17 20 17H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="7" cy="17" r="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="17" cy="17" r="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="metric-content">
                <p className="metric-label">Tractors Sold</p>
                <p className="metric-value">{loading ? '...' : monthlyMetrics.tractors_sold}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <section className="actions-section">
          <button className="action-btn primary" onClick={handleAddExistingOwner}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Customer
          </button>
          <button className="action-btn secondary" onClick={handleAddEnquiry}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Add Enquiry
          </button>
        </section>

        {/* Follow-ups */}
        <section className="followups-section">
          <div className="section-header">
            <h2 className="section-title">Upcoming Follow-ups</h2>
            <span className="followup-count">{followUpsToday.length}</span>
          </div>
          <div className="followups-list">
            {loading ? (
              <div className="empty-state">
                <p>Loading...</p>
              </div>
            ) : followUpsToday.length > 0 ? (
              followUpsToday.map((followUp) => (
                <div 
                  key={followUp.id} 
                  className="followup-card"
                  onClick={() => followUp.enquiry_id && navigate(`/enquiries/${followUp.enquiry_id}`)}
                >
                  <div className="followup-time">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <div>
                      {followUp.followUpDate && <div className="followup-date-label">{followUp.followUpDate}</div>}
                      {followUp.followUpTime && <div className="followup-time-label">{followUp.followUpTime}</div>}
                    </div>
                  </div>
                  <div className="followup-content">
                    <h3 className="followup-customer">{followUp.customerName}</h3>
                    <p className="followup-type">{followUp.enquiryType}</p>
                  </div>
                  <div className="followup-status">
                    <span className={`status-badge ${followUp.status}`}>
                      {followUp.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No upcoming follow-ups scheduled</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default Dashboard

