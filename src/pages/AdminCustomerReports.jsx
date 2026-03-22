import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { adminAPI, authAPI, getCurrentUser } from '../services/api'
import './Admin.css'
import './AdminReports.css'

const AdminCustomerReports = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [users, setUsers] = useState([])
  const [customerReport, setCustomerReport] = useState([])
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
      const data = await adminAPI.getCustomerReport(buildParams(override))
      setCustomerReport(data || [])
    } catch (error) {
      console.error('Failed to load customer report:', error)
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
              <h1 className="welcome-title">Customers Added by Salesman</h1>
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
            <h2 className="section-title">Customers Added by Salesman</h2>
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
                placeholder="Name, mobile, address..."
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

          <div className="users-table report-table customers-report-table">
            <div className="table-header">
              <div className="table-cell">Customer</div>
              <div className="table-cell">Mobile</div>
              <div className="table-cell">Salesman</div>
              <div className="table-cell">Date</div>
            </div>
            {loading ? (
              <div className="empty-state">Loading...</div>
            ) : customerReport.length === 0 ? (
              <div className="empty-state">No customers found</div>
            ) : (
              customerReport.map(customer => (
                <div
                  key={customer.id}
                  className="table-row report-row-clickable"
                  onClick={() => navigate(`/customers/${customer.id}`, { state: { from: location.pathname + location.search } })}
                >
                  <div className="table-cell">
                    {customer.first_name || ''} {customer.middle_name || ''} {customer.last_name || ''}
                  </div>
                  <div className="table-cell">{customer.mobile || 'N/A'}</div>
                  <div className="table-cell">{customer.salesman_name || 'N/A'}</div>
                  <div className="table-cell">
                    {customer.created_at ? new Date(customer.created_at).toLocaleDateString('en-IN') : 'N/A'}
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

export default AdminCustomerReports

