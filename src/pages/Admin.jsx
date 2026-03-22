import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminAPI, authAPI, getCurrentUser } from '../services/api'
import './Admin.css'

const Admin = () => {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalEnquiries: 0,
    totalUsers: 0,
    activeUsers: 0
  })
  const [customerReport, setCustomerReport] = useState([])
  const [enquiryReport, setEnquiryReport] = useState([])

  useEffect(() => {
    // Check if user is admin
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/login')
      return
    }
    setUser(currentUser)

    loadUsers()
    loadStats()
  }, [navigate])

  const loadUsers = async () => {
    try {
      const usersData = await adminAPI.getUsers()
      setUsers(usersData)
    } catch (error) {
      console.error('Failed to load users:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    }
  }

  const loadStats = async () => {
    try {
      const statsData = await adminAPI.getStats()
      setStats({
        totalCustomers: statsData?.totalCustomers || 0,
        totalEnquiries: statsData?.totalEnquiries || 0,
        totalUsers: statsData?.totalUsers || 0,
        activeUsers: statsData?.activeUsers || 0
      })
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  const loadReports = async () => {
    try {
      const [customersData, enquiriesData] = await Promise.all([
        adminAPI.getCustomerReport(),
        adminAPI.getEnquiryReport()
      ])
      setCustomerReport(customersData || [])
      setEnquiryReport(enquiriesData || [])
    } catch (error) {
      console.error('Failed to load reports:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    }
  }

  const handleLogout = () => {
    authAPI.logout()
    navigate('/login')
  }

  const salesmanUsers = users.filter(u => u.role === 'salesman')
  const salesmanOptions = [{ id: '', name: 'All Salesmen' }, ...salesmanUsers]
  const currentMonthLabel = new Date().toLocaleString('en-IN', { month: 'long' })

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <div className="mahindra-logo">
              <img src="/mahindra-logo.png" alt="Mahindra Tractors" />
            </div>
            <div className="welcome-section">
              <h1 className="welcome-title">Admin Panel</h1>
              <p className="welcome-subtitle">{user?.name || 'Administrator'}</p>
            </div>
          </div>
          <div className="header-actions"></div>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-layout">
          <aside className="admin-sidebar">
            <div className="admin-sidebar-title">Menu</div>
            <button className="admin-sidebar-btn" onClick={() => navigate('/admin/reports/customers')}>
              All Customers
            </button>
            <button className="admin-sidebar-btn" onClick={() => navigate('/admin/reports/enquiries')}>
              Total Enquiries
            </button>
            <button className="admin-sidebar-btn" onClick={() => navigate('/map', { state: { from: '/admin' } })}>
              View Map
            </button>
            <button className="admin-sidebar-btn" onClick={() => navigate('/admin/manage-users')}>
              Manage Users
            </button>
            <button className="admin-sidebar-btn danger" onClick={handleLogout}>
              Logout
            </button>
          </aside>
          <div className="admin-content">
          {/* Admin Dashboard */}
          <section className="users-section admin-dashboard">
            <div className="section-header">
              <h2 className="section-title">Admin Dashboard ({currentMonthLabel})</h2>
            </div>
            <div className="admin-metrics-grid">
              <div
                className="admin-metric-card metric-clickable"
                onClick={() => {
                  const now = new Date()
                  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
                  const to = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, '0')}`
                  navigate(`/admin/reports/customers?from=${from}&to=${to}`)
                }}
              >
                <p className="admin-metric-label">Total Customers</p>
                <p className="admin-metric-value">{stats.totalCustomers}</p>
              </div>
              <div
                className="admin-metric-card metric-clickable"
                onClick={() => {
                  const now = new Date()
                  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
                  const to = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, '0')}`
                  navigate(`/admin/reports/enquiries?from=${from}&to=${to}`)
                }}
              >
                <p className="admin-metric-label">Total Enquiries</p>
                <p className="admin-metric-value">{stats.totalEnquiries}</p>
              </div>
              <div
                className="admin-metric-card metric-clickable"
                onClick={() => navigate('/admin/manage-users')}
              >
                <p className="admin-metric-label">Total Users</p>
                <p className="admin-metric-value">{stats.totalUsers}</p>
              </div>
              <div
                className="admin-metric-card metric-clickable"
                onClick={() => navigate('/admin/manage-users')}
              >
                <p className="admin-metric-label">Active Users</p>
                <p className="admin-metric-value">{stats.activeUsers}</p>
              </div>
            </div>
          </section>
        </div>
        </div>
      </main>

    </div>
  )
}

export default Admin

