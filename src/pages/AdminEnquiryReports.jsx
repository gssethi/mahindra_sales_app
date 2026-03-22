import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { adminAPI, authAPI, getCurrentUser } from '../services/api'
import './Admin.css'
import './AdminReports.css'

const AdminEnquiryReports = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [users, setUsers] = useState([])
  const [enquiryReport, setEnquiryReport] = useState([])
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    salesmanId: '',
    search: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/login')
      return
    }
    loadUsers()
  }, [navigate])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const from = params.get('from') || ''
    const to = params.get('to') || ''
    if (from || to) {
      setFilters((prev) => ({ ...prev, from, to }))
    }
    loadReport({ from, to })
  }, [location.search])

  const handleLogout = () => {
    authAPI.logout()
    navigate('/login')
  }

  const loadUsers = async () => {
    try {
      const usersData = await adminAPI.getUsers()
      setUsers(usersData || [])
    } catch (error) {
      console.error('Failed to load users:', error)
    }
  }

  const buildParams = (override = {}) => {
    const params = {}
    const fromVal = override.from ?? filters.from
    const toVal = override.to ?? filters.to
    if (fromVal) params.from = fromVal
    if (toVal) params.to = toVal
    if (filters.salesmanId) params.salesman_id = filters.salesmanId
    if (filters.search) params.search = filters.search.trim()
    return params
  }

  const loadReport = async (override = {}) => {
    try {
      setLoading(true)
      const data = await adminAPI.getEnquiryReport(buildParams(override))
      setEnquiryReport(data || [])
    } catch (error) {
      console.error('Failed to load enquiry report:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const salesmanUsers = users.filter(u => u.role === 'salesman')
  const salesmanOptions = [{ id: '', name: 'All Salesmen' }, ...salesmanUsers]

  return (
    <div className="admin-page admin-reports-page">
      <header className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <div className="mahindra-logo">
              <img src="/mahindra-logo.png" alt="Mahindra Tractors" />
            </div>
            <div className="welcome-section">
              <h1 className="welcome-title">Enquiries by Salesman</h1>
              <p className="welcome-subtitle">Reports & Filters</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="back-btn" onClick={() => navigate('/admin')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back
            </button>
          </div>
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
            <button className="admin-sidebar-btn" onClick={() => navigate('/admin/manage-users')}>
              Manage Users
            </button>
            <button className="admin-sidebar-btn danger" onClick={handleLogout}>
              Logout
            </button>
          </aside>
          <section className="users-section report-section admin-content">
          <div className="section-header">
            <h2 className="section-title">Enquiries by Salesman</h2>
            <button className="add-btn" onClick={loadReport}>
              Refresh
            </button>
          </div>

          <div className="report-filters">
            <div className="filter-group">
              <label>From</label>
              <input
                type="date"
                value={filters.from}
                onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              />
            </div>
            <div className="filter-group">
              <label>To</label>
              <input
                type="date"
                value={filters.to}
                onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              />
            </div>
            <div className="filter-group">
              <label>Salesman</label>
              <select
                value={filters.salesmanId}
                onChange={(e) => setFilters({ ...filters, salesmanId: e.target.value })}
              >
                {salesmanOptions.map(option => (
                  <option key={option.id || 'all'} value={option.id}>
                    {option.name || option.username || 'All Salesmen'}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group filter-search">
              <label>Search</label>
              <input
                type="text"
                placeholder="Customer, model, priority..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </div>
            <div className="filter-actions">
                <button className="filter-btn" onClick={() => loadReport()} disabled={loading}>
                Apply
              </button>
              <button
                className="filter-btn secondary"
                onClick={() => {
                  setFilters({ from: '', to: '', salesmanId: '', search: '' })
                    setTimeout(() => loadReport({ from: '', to: '' }), 0)
                }}
              >
                Clear
              </button>
            </div>
          </div>

          <div className="users-table report-table enquiries-report-table">
            <div className="table-header">
              <div className="table-cell">Customer</div>
              <div className="table-cell">Type</div>
              <div className="table-cell">Priority</div>
              <div className="table-cell">Status</div>
              <div className="table-cell">Salesman</div>
              <div className="table-cell">Date</div>
            </div>
            {loading ? (
              <div className="empty-state">Loading...</div>
            ) : enquiryReport.length === 0 ? (
              <div className="empty-state">No enquiries found</div>
            ) : (
              enquiryReport.map(enquiry => (
                <div
                  key={enquiry.id}
                  className="table-row report-row-clickable"
                  onClick={() => navigate(`/enquiries/${enquiry.id}`, { state: { from: location.pathname + location.search } })}
                >
                  <div className="table-cell">
                    {enquiry.first_name || ''} {enquiry.middle_name || ''} {enquiry.last_name || ''}
                  </div>
                  <div className="table-cell">{enquiry.enquiry_type || 'N/A'}</div>
                  <div className="table-cell">{enquiry.priority || 'N/A'}</div>
                  <div className="table-cell">{enquiry.status || 'N/A'}</div>
                  <div className="table-cell">{enquiry.salesman_name || 'N/A'}</div>
                  <div className="table-cell">
                    {enquiry.created_at ? new Date(enquiry.created_at).toLocaleDateString('en-IN') : 'N/A'}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
        </div>
      </main>
    </div>
  )
}

export default AdminEnquiryReports

