import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { enquiryAPI, getCurrentUser } from '../services/api'
import './EnquiriesList.css'

const EnquiriesList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [enquiries, setEnquiries] = useState([])
  const [filteredEnquiries, setFilteredEnquiries] = useState([])
  const [filter, setFilter] = useState('current-month') // 'current-month', 'all', 'customer', or specific month
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedYear, setSelectedYear] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState('') // For customer filter
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'table'
  const [searchQuery, setSearchQuery] = useState('') // Search query

  // Get current month/year for default filter
  const currentDate = new Date()
  const currentMonth = currentDate.getMonth() + 1
  const currentYear = currentDate.getFullYear()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    loadEnquiries()
  }, [navigate])

  useEffect(() => {
    applyFilter()
  }, [enquiries, filter, selectedMonth, selectedYear, selectedCustomerId, searchQuery])

  const loadEnquiries = async () => {
    try {
      setLoading(true)
      // Load enquiries for the current logged-in user
      const data = await enquiryAPI.getMyEnquiries()
      console.log('Enquiries loaded:', data)
      setEnquiries(data || [])
    } catch (error) {
      console.error('Failed to load enquiries:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    if (!enquiries.length) {
      setFilteredEnquiries([])
      return
    }

    let filtered = []

    if (filter === 'current-month') {
      filtered = enquiries.filter(enquiry => {
        const enquiryDate = new Date(enquiry.created_at)
        return enquiryDate.getMonth() + 1 === currentMonth &&
               enquiryDate.getFullYear() === currentYear
      })
    } else if (filter === 'all') {
      filtered = enquiries
    } else if (filter === 'customer' && selectedCustomerId) {
      // Filter by customer ID - show all enquiries for selected customer
      filtered = enquiries.filter(enquiry => {
        return enquiry.customer_id === parseInt(selectedCustomerId)
      })
    } else if (filter === 'custom' && selectedMonth && selectedYear) {
      filtered = enquiries.filter(enquiry => {
        const enquiryDate = new Date(enquiry.created_at)
        return enquiryDate.getMonth() + 1 === parseInt(selectedMonth) &&
               enquiryDate.getFullYear() === parseInt(selectedYear)
      })
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(enquiry => {
        // Search in customer name
        const fullName = `${enquiry.first_name || ''} ${enquiry.middle_name || ''} ${enquiry.last_name || ''}`.toLowerCase()
        if (fullName.includes(query)) return true
        
        // Search in mobile
        if (enquiry.mobile && enquiry.mobile.toString().includes(query)) return true
        
        // Search in enquiry type
        if (enquiry.enquiry_type && enquiry.enquiry_type.toLowerCase().includes(query)) return true
        
        // Search in model
        if (enquiry.mahindra_model && enquiry.mahindra_model.toLowerCase().includes(query)) return true
        
        // Search in priority
        if (enquiry.priority && enquiry.priority.toLowerCase().includes(query)) return true
        
        // Search in location (area, city, state)
        if (enquiry.area && enquiry.area.toLowerCase().includes(query)) return true
        if (enquiry.city && enquiry.city.toLowerCase().includes(query)) return true
        if (enquiry.state && enquiry.state.toLowerCase().includes(query)) return true
        
        // Search in Justdial status
        const hasJustdial = Boolean(enquiry.justdial) && enquiry.justdial !== 0 && enquiry.justdial !== '0'
        if (hasJustdial && 'justdial'.includes(query)) return true
        
        // Search in tractor location
        if (enquiry.tractor_location && enquiry.tractor_location.toLowerCase().includes(query)) return true
        
        // Search in registration state preference
        if (enquiry.registration_state_preference && enquiry.registration_state_preference.toLowerCase().includes(query)) return true
        
        // Search in payment mode
        if (enquiry.payment_mode && enquiry.payment_mode.toLowerCase().includes(query)) return true
        
        return false
      })
    }

    // Sort by created date (newest first)
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    setFilteredEnquiries(filtered)
  }

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter)
    if (newFilter !== 'custom') {
      setSelectedMonth('')
      setSelectedYear('')
    }
    if (newFilter !== 'customer') {
      setSelectedCustomerId('')
    }
  }

  // Get unique customers from enquiries for filter dropdown
  const getUniqueCustomers = () => {
    const customerMap = new Map()
    enquiries.forEach(enquiry => {
      if (enquiry.customer_id && !customerMap.has(enquiry.customer_id)) {
        const customerName = `${enquiry.first_name || ''} ${enquiry.middle_name || ''} ${enquiry.last_name || ''}`.trim()
        const mobile = enquiry.mobile || ''
        customerMap.set(enquiry.customer_id, {
          id: enquiry.customer_id,
          name: customerName || 'Unknown',
          mobile: mobile
        })
      }
    })
    return Array.from(customerMap.values()).sort((a, b) => {
      // Sort by name
      if (a.name < b.name) return -1
      if (a.name > b.name) return 1
      return 0
    })
  }

  const uniqueCustomers = getUniqueCustomers()

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMonthName = (month) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December']
    return months[month - 1] || ''
  }

  const getEnquiryTypeLabel = (type) => {
    const labels = {
      'new_purchase': 'New Purchase',
      'repair': 'Repair',
      'service': 'Service'
    }
    return labels[type] || type
  }

  const getPriorityColor = (priority) => {
    const colors = {
      'hot': '#E5223E',
      'warm': '#FF9500',
      'cold': '#007BFF'
    }
    return colors[priority] || '#666666'
  }

  // Generate year options (current year and 2 years back)
  const yearOptions = []
  for (let y = currentYear; y >= currentYear - 2; y--) {
    yearOptions.push(y)
  }

  return (
    <div className="enquiries-list-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">Enquiries</h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main className="page-main">
        {/* Search Section */}
        <section className="search-section">
          <div className="search-container">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="search-icon">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search enquiries by customer, mobile, type, model, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}
          </div>
        </section>

        {/* Filter Section */}
        <section className="filter-section">
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filter === 'current-month' ? 'active' : ''}`}
              onClick={() => handleFilterChange('current-month')}
            >
              This Month ({getMonthName(currentMonth)} {currentYear})
            </button>
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              All Time
            </button>
            <button 
              className={`filter-btn ${filter === 'customer' ? 'active' : ''}`}
              onClick={() => handleFilterChange('customer')}
            >
              By Customer
            </button>
            <button 
              className={`filter-btn ${filter === 'custom' ? 'active' : ''}`}
              onClick={() => handleFilterChange('custom')}
            >
              Custom
            </button>
          </div>

          {filter === 'customer' && (
            <div className="custom-filter">
              <select 
                value={selectedCustomerId} 
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="filter-select"
                style={{ width: '100%', maxWidth: '400px' }}
              >
                <option value="">Select Customer</option>
                {uniqueCustomers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} {customer.mobile ? `(${customer.mobile})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {filter === 'custom' && (
            <div className="custom-filter">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="filter-select"
              >
                <option value="">Select Month</option>
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                  <option key={m} value={m}>{getMonthName(m)}</option>
                ))}
              </select>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(e.target.value)}
                className="filter-select"
              >
                <option value="">Select Year</option>
                {yearOptions.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-summary">
            <span className="count-badge">{filteredEnquiries.length}</span>
            <span className="count-label">
              {filter === 'current-month' ? `enquiries in ${getMonthName(currentMonth)} ${currentYear}` :
               filter === 'all' ? 'total enquiries' :
               filter === 'customer' && selectedCustomerId ? (
                 (() => {
                   const selectedCustomer = uniqueCustomers.find(c => c.id === parseInt(selectedCustomerId))
                   return selectedCustomer 
                     ? `enquiries for ${selectedCustomer.name}`
                     : 'Select a customer'
                 })()
               ) :
               selectedMonth && selectedYear ? `enquiries in ${getMonthName(parseInt(selectedMonth))} ${selectedYear}` :
               filter === 'customer' ? 'Select a customer' :
               'Select month and year'}
            </span>
            <div className="view-toggle">
              <button
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button
                className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 3H5C3.89543 3 3 3.89543 3 5V9M9 3H19C20.1046 3 21 3.89543 21 5V9M9 3V21M9 21H5C3.89543 21 3 20.1046 3 19V15M9 21H19C20.1046 21 21 20.1046 21 19V15M3 9V15M21 9V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Enquiries List */}
        <section className="enquiries-section">
          {loading ? (
            <div className="loading-state">
              <p>Loading enquiries...</p>
            </div>
          ) : filteredEnquiries.length > 0 ? (
            viewMode === 'table' ? (
              <div className="enquiries-table-container">
                <table className="enquiries-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Mobile</th>
                      <th>Type</th>
                      <th>Priority</th>
                      <th>Model</th>
                      <th>Quantity</th>
                      <th>Tractor Location</th>
                      <th>Registration State</th>
                      <th>Payment Mode</th>
                      <th>Location</th>
                      <th>Justdial</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEnquiries.map((enquiry) => {
                      const hasJustdial = Boolean(enquiry.justdial) && enquiry.justdial !== 0 && enquiry.justdial !== '0'
                      const hasTrolley = Boolean(enquiry.trolley) && enquiry.trolley !== 0 && enquiry.trolley !== '0'
                      const hasImplements = Boolean(enquiry.implements) && enquiry.implements !== 0 && enquiry.implements !== '0'
                      const additionalItems = []
                      if (hasTrolley) additionalItems.push('Trolley')
                      if (hasImplements) additionalItems.push('Implements')
                      
                      return (
                        <tr 
                          key={enquiry.id}
                          className="enquiry-row-clickable"
                          onClick={() => navigate(`/enquiries/${enquiry.id}`)}
                        >
                          <td>
                            <div className="table-cell-name">
                              {enquiry.first_name || ''} {enquiry.middle_name || ''} {enquiry.last_name || ''}
                            </div>
                          </td>
                          <td>{enquiry.mobile || 'N/A'}</td>
                          <td>
                            <span className="table-badge" style={{ backgroundColor: getPriorityColor(enquiry.priority) }}>
                              {getEnquiryTypeLabel(enquiry.enquiry_type)}
                            </span>
                          </td>
                          <td>
                            <span className="table-priority" style={{ color: getPriorityColor(enquiry.priority) }}>
                              {enquiry.priority?.toUpperCase() || 'N/A'}
                            </span>
                          </td>
                          <td>{enquiry.mahindra_model || 'N/A'}</td>
                          <td>{enquiry.quantity || 'N/A'}</td>
                          <td>{enquiry.tractor_location || <span className="table-empty">N/A</span>}</td>
                          <td>{enquiry.registration_state_preference || <span className="table-empty">N/A</span>}</td>
                          <td>
                            <span className={`table-badge ${enquiry.payment_mode === 'cash' ? 'payment-cash' : 'payment-finance'}`}>
                              {enquiry.payment_mode === 'cash' ? 'Cash' : enquiry.payment_mode === 'finance' ? 'Finance' : 'N/A'}
                            </span>
                          </td>
                          <td>
                            {enquiry.city ? (
                              <div className="table-location">
                                {enquiry.area && <div>{enquiry.area}</div>}
                                {enquiry.city && <div>{enquiry.city}</div>}
                                {enquiry.state && <div className="table-location-state">{enquiry.state}</div>}
                              </div>
                            ) : 'N/A'}
                          </td>
                          <td>
                            {hasJustdial ? (
                              <span className="table-badge justdial">Yes</span>
                            ) : (
                              <span className="table-empty">No</span>
                            )}
                          </td>
                          <td>{formatDate(enquiry.created_at)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
            <div className="enquiries-grid">
              {filteredEnquiries.map((enquiry) => (
                <div
                  key={enquiry.id}
                  className="enquiry-card enquiry-card-clickable"
                  onClick={() => navigate(`/enquiries/${enquiry.id}`)}
                >
                  <div className="enquiry-header">
                    <div className="enquiry-type-badge" style={{ backgroundColor: getPriorityColor(enquiry.priority) }}>
                      {getEnquiryTypeLabel(enquiry.enquiry_type)}
                    </div>
                    <div className="priority-badge" style={{ 
                      backgroundColor: `${getPriorityColor(enquiry.priority)}20`,
                      color: getPriorityColor(enquiry.priority),
                      borderColor: getPriorityColor(enquiry.priority)
                    }}>
                      {enquiry.priority?.toUpperCase() || 'N/A'}
                    </div>
                  </div>

                  <div className="enquiry-content">
                    <div className="customer-info-section">
                      <h3 className="customer-name">
                        {enquiry.first_name || ''} {enquiry.middle_name || ''} {enquiry.last_name || ''}
                      </h3>
                      <p className="customer-mobile">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {enquiry.mobile || 'N/A'}
                      </p>
                    </div>

                    <div className="enquiry-details">
                      {enquiry.mahindra_model && (
                        <div className="detail-item">
                          <span className="detail-label">Model:</span>
                          <span className="detail-value">{enquiry.mahindra_model}</span>
                        </div>
                      )}
                      {enquiry.quantity && (
                        <div className="detail-item">
                          <span className="detail-label">Quantity:</span>
                          <span className="detail-value">{enquiry.quantity}</span>
                        </div>
                      )}
                      {enquiry.purchase_timeframe && (
                        <div className="detail-item">
                          <span className="detail-label">Timeframe:</span>
                          <span className="detail-value">{enquiry.purchase_timeframe}</span>
                        </div>
                      )}
                      {(() => {
                        // Convert to boolean properly (handle 0/1 from database)
                        const hasTrolley = Boolean(enquiry.trolley) && enquiry.trolley !== 0 && enquiry.trolley !== '0'
                        const hasImplements = Boolean(enquiry.implements) && enquiry.implements !== 0 && enquiry.implements !== '0'
                        const hasJustdial = Boolean(enquiry.justdial) && enquiry.justdial !== 0 && enquiry.justdial !== '0'
                        const additionalItems = []
                        
                        if (hasTrolley) additionalItems.push('Trolley')
                        if (hasImplements) additionalItems.push('Implements')
                        
                        return (
                          <>
                            {additionalItems.length > 0 && (
                              <div className="detail-item">
                                <span className="detail-label">Additional:</span>
                                <span className="detail-value">{additionalItems.join(', ')}</span>
                              </div>
                            )}
                            {hasJustdial && (
                              <div className="detail-item">
                                <span className="detail-label">Justdial:</span>
                                <span className="detail-value">Yes</span>
                              </div>
                            )}
                          </>
                        )
                      })()}
                      {enquiry.tractor_location && (
                        <div className="detail-item">
                          <span className="detail-label">Tractor Location:</span>
                          <span className="detail-value">{enquiry.tractor_location}</span>
                        </div>
                      )}
                      {enquiry.registration_state_preference && (
                        <div className="detail-item">
                          <span className="detail-label">Registration State:</span>
                          <span className="detail-value">{enquiry.registration_state_preference}</span>
                        </div>
                      )}
                      {enquiry.payment_mode && (
                        <div className="detail-item">
                          <span className="detail-label">Payment Mode:</span>
                          <span className="detail-value">
                            <span className={`payment-badge ${enquiry.payment_mode === 'cash' ? 'payment-cash' : 'payment-finance'}`}>
                              {enquiry.payment_mode === 'cash' ? 'Cash' : enquiry.payment_mode === 'finance' ? 'Finance' : enquiry.payment_mode}
                            </span>
                          </span>
                        </div>
                      )}
                      {(enquiry.area || enquiry.city || enquiry.state) && (
                        <div className="detail-item">
                          <span className="detail-label">Location:</span>
                          <span className="detail-value">
                            {[enquiry.area, enquiry.city, enquiry.state].filter(Boolean).join(', ') || 'N/A'}
                          </span>
                        </div>
                      )}
                      {enquiry.latitude && enquiry.longitude && (
                        <div className="detail-item">
                          <span className="detail-label">Coordinates:</span>
                          <span className="detail-value" style={{ fontSize: '0.8125rem', fontFamily: 'monospace' }}>
                            {parseFloat(enquiry.latitude).toFixed(6)}, {parseFloat(enquiry.longitude).toFixed(6)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="enquiry-footer">
                      <p className="enquiry-date">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {formatDate(enquiry.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )
          ) : (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p>No enquiries found for the selected period</p>
              <button className="add-btn" onClick={() => navigate('/new-enquiry')}>
                Add New Enquiry
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default EnquiriesList

