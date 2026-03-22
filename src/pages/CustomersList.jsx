import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { customerAPI, getCurrentUser } from '../services/api'
import './CustomersList.css'

const CustomersList = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [filter, setFilter] = useState('current-month') // 'current-month', 'all', or specific month
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedYear, setSelectedYear] = useState('')
  const [selectedImage, setSelectedImage] = useState(null) // For image lightbox
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'table'
  const [searchQuery, setSearchQuery] = useState('') // Search query
  const [carouselData, setCarouselData] = useState(null) // For tractor images carousel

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
    loadCustomers()
  }, [navigate])

  useEffect(() => {
    applyFilter()
  }, [customers, filter, selectedMonth, selectedYear, searchQuery])

  const loadCustomers = async () => {
    try {
      setLoading(true)
      const data = await customerAPI.getAll()
      console.log('Customers loaded:', data)
      
      // Fetch detailed customer data with tractors and photos for each customer
      const customersWithDetails = await Promise.all(
        (data || []).map(async (customer) => {
          try {
            const detailedData = await customerAPI.getById(customer.id)
            console.log(`Customer ${customer.id} details:`, detailedData)
            console.log(`Customer ${customer.id} tractors:`, detailedData?.tractors)
            if (detailedData?.tractors) {
              detailedData.tractors.forEach((tractor, idx) => {
                console.log(`  Tractor ${idx + 1} (${tractor.brand} ${tractor.model}):`, tractor.photos?.length || 0, 'photos')
              })
            }
            return detailedData || customer
          } catch (error) {
            console.error(`Failed to load details for customer ${customer.id}:`, error)
            return customer
          }
        })
      )
      
      console.log('All customers with details:', customersWithDetails)
      setCustomers(customersWithDetails || [])
    } catch (error) {
      console.error('Failed to load customers:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const applyFilter = () => {
    if (!customers.length) {
      setFilteredCustomers([])
      return
    }

    let filtered = [...customers]

    // Apply date filter
    if (filter === 'current-month') {
      filtered = customers.filter(customer => {
        const createdDate = new Date(customer.created_at)
        return createdDate.getMonth() + 1 === currentMonth && 
               createdDate.getFullYear() === currentYear
      })
    } else if (filter === 'custom' && selectedMonth && selectedYear) {
      filtered = customers.filter(customer => {
        const createdDate = new Date(customer.created_at)
        return createdDate.getMonth() + 1 === parseInt(selectedMonth) && 
               createdDate.getFullYear() === parseInt(selectedYear)
      })
    }
    // 'all' filter shows all customers

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(customer => {
        // Search in name
        const fullName = `${customer.first_name || ''} ${customer.middle_name || ''} ${customer.last_name || ''}`.toLowerCase()
        if (fullName.includes(query)) return true
        
        // Search in mobile
        if (customer.mobile && customer.mobile.toString().includes(query)) return true
        
        // Search in address
        if (customer.address && customer.address.toLowerCase().includes(query)) return true
        
        // Search in location (area, city, state)
        const location = customer.locations && customer.locations.length > 0 
          ? customer.locations[0] 
          : (customer.latitude ? customer : null)
        if (location) {
          if (location.area && location.area.toLowerCase().includes(query)) return true
          if (location.city && location.city.toLowerCase().includes(query)) return true
          if (location.state && location.state.toLowerCase().includes(query)) return true
        }
        
        // Search in tractor details
        if (customer.tractors && customer.tractors.length > 0) {
          for (const tractor of customer.tractors) {
            if (tractor.brand && tractor.brand.toLowerCase().includes(query)) return true
            if (tractor.model && tractor.model.toLowerCase().includes(query)) return true
            if (tractor.purpose_for_use && tractor.purpose_for_use.toLowerCase().includes(query)) return true
          }
        }
        
        return false
      })
    }

    setFilteredCustomers(filtered)
  }

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter)
    if (newFilter === 'current-month') {
      setSelectedMonth('')
      setSelectedYear('')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const getMonthName = (monthNum) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December']
    return months[monthNum - 1]
  }

  // Generate year options (current year and 2 years back)
  const yearOptions = []
  for (let y = currentYear; y >= currentYear - 2; y--) {
    yearOptions.push(y)
  }

  return (
    <div className="customers-list-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">Customers Added</h1>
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
              placeholder="Search customers by name, mobile, address, location, or tractor..."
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
              className={`filter-btn ${filter === 'custom' ? 'active' : ''}`}
              onClick={() => handleFilterChange('custom')}
            >
              Custom
            </button>
          </div>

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
            <span className="count-badge">{filteredCustomers.length}</span>
            <span className="count-label">
              {filter === 'current-month' ? `customers added in ${getMonthName(currentMonth)} ${currentYear}` :
               filter === 'all' ? 'total customers added' :
               selectedMonth && selectedYear ? `customers added in ${getMonthName(parseInt(selectedMonth))} ${selectedYear}` :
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

        {/* Customers List */}
        <section className="customers-section">
          {loading ? (
            <div className="loading-state">
              <p>Loading customers...</p>
            </div>
          ) : filteredCustomers.length > 0 ? (
            viewMode === 'table' ? (
              <div className="customers-table-container">
                <table className="customers-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Mobile</th>
                      <th>Address</th>
                      <th>Location</th>
                      <th>Tractors</th>
                      <th>Added On</th>
                      <th>Images</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id}>
                        <td>
                          <div className="table-cell-name">
                            <div className="table-avatar">
                              {customer.first_name?.charAt(0)}{customer.last_name?.charAt(0)}
                            </div>
                            <div>
                              <div className="table-name">
                                {customer.first_name} {customer.middle_name || ''} {customer.last_name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{customer.mobile || 'N/A'}</td>
                        <td>
                          <div className="table-address" title={customer.address}>
                            {customer.address || 'N/A'}
                          </div>
                        </td>
                        <td>
                          {(() => {
                            // Handle locations array (from getById) or direct location properties (from getAll with join)
                            const location = customer.locations && customer.locations.length > 0 
                              ? customer.locations[0] 
                              : (customer.latitude ? {
                                  area: customer.area,
                                  city: customer.city,
                                  state: customer.state
                                } : null)
                            
                            if (location && (location.city || location.state || location.area)) {
                              return (
                                <div className="table-location">
                                  {location.area && <div>{location.area}</div>}
                                  {location.city && <div>{location.city}</div>}
                                  {location.state && <div className="table-location-state">{location.state}</div>}
                                </div>
                              )
                            }
                            return <span className="table-empty">N/A</span>
                          })()}
                        </td>
                        <td>
                          {customer.tractors && customer.tractors.length > 0 ? (
                            <div className="table-tractor-details">
                              <div className="tractor-detail-main">
                                <strong>{customer.tractors[0].brand} {customer.tractors[0].model}</strong>
                                {customer.tractors[0].purpose_for_use && (
                                  <span className="tractor-purpose"> • {customer.tractors[0].purpose_for_use}</span>
                                )}
                              </div>
                              {customer.tractors.length > 1 && (
                                <div className="tractor-more-indicator">
                                  +{customer.tractors.length - 1} more
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="table-empty">None</span>
                          )}
                        </td>
                        <td>{formatDate(customer.created_at)}</td>
                        <td>
                          {customer.tractors && customer.tractors.length > 0 ? (
                            <div className="table-tractor-images">
                              {(() => {
                                // Get all photos from all tractors
                                const allPhotos = []
                                customer.tractors.forEach((tractor, idx) => {
                                  if (tractor.photos && tractor.photos.length > 0) {
                                    tractor.photos.forEach(photo => {
                                      allPhotos.push({
                                        ...photo,
                                        tractor: tractor,
                                        tractorIndex: idx
                                      })
                                    })
                                  }
                                })
                                
                                // Show first 3 thumbnails, or all if less than 3
                                const displayPhotos = allPhotos.slice(0, 3)
                                
                                if (displayPhotos.length === 0) {
                                  return <span className="table-empty">No images</span>
                                }
                                
                                return (
                                  <div className="tractor-image-thumbnails">
                                    {displayPhotos.map((photo, idx) => {
                                      const getApiBaseUrl = () => {
                                        const envUrl = import.meta.env.VITE_API_URL
                                        if (envUrl && !envUrl.includes('localhost')) {
                                          return envUrl.replace(/\/api\/?$/, '')
                                        }
                                        const hostname = window.location.hostname
                                        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
                                          return `http://${hostname}:8000`
                                        }
                                        return envUrl ? envUrl.replace(/\/api\/?$/, '') : 'http://localhost:8000'
                                      }
                                      
                                      const API_BASE = getApiBaseUrl()
                                      let photoPath = photo.photo_url || ''
                                      
                                      if (!photoPath.startsWith('/api/uploads/tractors/')) {
                                        if (photoPath.startsWith('/uploads/tractors/')) {
                                          photoPath = '/api' + photoPath
                                        } else if (photoPath.startsWith('/tractors/')) {
                                          photoPath = '/api/uploads' + photoPath
                                        } else if (photoPath.startsWith('/')) {
                                          photoPath = '/api/uploads/tractors' + photoPath
                                        } else {
                                          photoPath = '/api/uploads/tractors/' + photoPath
                                        }
                                      }
                                      
                                      const imageUrl = `${API_BASE}${photoPath}`
                                      
                                      return (
                                        <img
                                          key={photo.id || idx}
                                          src={imageUrl}
                                          alt={`${photo.tractor.brand} ${photo.tractor.model} - Photo ${idx + 1}`}
                                          className="tractor-thumbnail"
                                          onClick={() => {
                                            // Set carousel data with all photos and tractor details
                                            // Collect all photos from all tractors
                                            const allPhotosForCarousel = []
                                            customer.tractors.forEach((t) => {
                                              if (t.photos && t.photos.length > 0) {
                                                t.photos.forEach(p => {
                                                  allPhotosForCarousel.push({
                                                    ...p,
                                                    tractor: t
                                                  })
                                                })
                                              }
                                            })
                                            
                                            const foundIndex = allPhotosForCarousel.findIndex(p => (p.id && photo.id && p.id === photo.id) || p.photo_url === photo.photo_url)
                                            setCarouselData({
                                              customer: customer,
                                              tractors: customer.tractors,
                                              allPhotos: allPhotosForCarousel,
                                              currentPhotoIndex: foundIndex >= 0 ? foundIndex : 0
                                            })
                                          }}
                                          onError={(e) => {
                                            e.target.style.display = 'none'
                                          }}
                                        />
                                      )
                                    })}
                                    {allPhotos.length > 3 && (
                                      <div 
                                        className="tractor-thumbnail more-count"
                                        onClick={() => {
                                          // Collect all photos from all tractors
                                          const allPhotosForCarousel = []
                                          customer.tractors.forEach((t) => {
                                            if (t.photos && t.photos.length > 0) {
                                              t.photos.forEach(p => {
                                                allPhotosForCarousel.push({
                                                  ...p,
                                                  tractor: t
                                                })
                                              })
                                            }
                                          })
                                          
                                          setCarouselData({
                                            customer: customer,
                                            tractors: customer.tractors,
                                            allPhotos: allPhotosForCarousel,
                                            currentPhotoIndex: 0
                                          })
                                        }}
                                      >
                                        +{allPhotos.length - 3}
                                      </div>
                                    )}
                                  </div>
                                )
                              })()}
                            </div>
                          ) : (
                            <span className="table-empty">No images</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
            <div className="customers-grid">
              {filteredCustomers.map((customer) => (
                <div key={customer.id} className="customer-card">
                  <div className="customer-header">
                    <div className="customer-avatar">
                      {customer.first_name?.charAt(0)}{customer.last_name?.charAt(0)}
                    </div>
                    <div className="customer-info">
                      <h3 className="customer-name">
                        {customer.first_name} {customer.middle_name || ''} {customer.last_name}
                      </h3>
                      <p className="customer-mobile">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {customer.mobile}
                      </p>
                    </div>
                  </div>
                  <div className="customer-details">
                    <p className="customer-address">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {customer.address}
                    </p>
                    <p className="customer-date">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Added on {formatDate(customer.created_at)}
                    </p>
                  </div>

                  {/* Tractors Section */}
                  {customer.tractors && customer.tractors.length > 0 ? (
                    <div className="tractors-section">
                      <h4 className="tractors-title">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'inline-block', marginRight: '8px' }}>
                          <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Tractors ({customer.tractors.length})
                      </h4>
                      {console.log('Rendering tractors for customer:', customer.id, customer.tractors)}
                      {customer.tractors.map((tractor, idx) => (
                        <div key={tractor.id || idx} className="tractor-item">
                          <div className="tractor-info">
                            <strong>{tractor.brand} {tractor.model}</strong>
                            {tractor.purpose_for_use && (
                              <span className="tractor-purpose"> • {tractor.purpose_for_use}</span>
                            )}
                          </div>
                          
                          {/* Tractor Photos */}
                          {tractor.photos && tractor.photos.length > 0 ? (
                            <div className="tractor-photos-gallery">
                              {tractor.photos.map((photo, photoIdx) => {
                                // Auto-detect API base URL based on current hostname (same logic as api.js)
                                const getApiBaseUrl = () => {
                                  const envUrl = import.meta.env.VITE_API_URL;
                                  if (envUrl && !envUrl.includes('localhost')) {
                                    return envUrl.replace(/\/api\/?$/, '');
                                  }
                                  const hostname = window.location.hostname;
                                  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
                                    return `http://${hostname}:8000`;
                                  }
                                  return envUrl ? envUrl.replace(/\/api\/?$/, '') : 'http://localhost:8000';
                                };
                                
                                const API_BASE = getApiBaseUrl();
                                
                                // Backend normalizes all URLs to /api/uploads/tractors/... format
                                let photoPath = photo.photo_url || '';
                                
                                // Fallback: handle old URLs that might not be normalized
                                if (!photoPath.startsWith('/api/uploads/tractors/')) {
                                  if (photoPath.startsWith('/uploads/tractors/')) {
                                    photoPath = '/api' + photoPath;
                                  } else if (photoPath.startsWith('/tractors/')) {
                                    photoPath = '/api/uploads' + photoPath;
                                  } else if (photoPath.startsWith('/')) {
                                    photoPath = '/api/uploads/tractors' + photoPath;
                                  } else {
                                    photoPath = '/api/uploads/tractors/' + photoPath;
                                  }
                                }
                                
                                const imageUrl = `${API_BASE}${photoPath}`;
                                console.log(`Rendering photo ${photoIdx + 1} for ${tractor.brand} ${tractor.model}:`, imageUrl, 'Original URL:', photo.photo_url);
                                return (
                                  <div key={photo.id || photoIdx} className="photo-item">
                                    <img
                                      src={imageUrl}
                                      alt={`${tractor.brand} ${tractor.model} - Photo ${photoIdx + 1}`}
                                      className="tractor-photo"
                                      onClick={() => setSelectedImage({
                                        url: imageUrl,
                                        alt: `${tractor.brand} ${tractor.model} - Photo ${photoIdx + 1}`,
                                        tractor: tractor
                                      })}
                                      onLoad={() => {
                                        console.log('Image loaded successfully:', imageUrl);
                                      }}
                                      onError={(e) => {
                                        console.error('Failed to load image:', imageUrl);
                                        console.error('Photo object:', photo);
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div style={{ fontSize: '0.75rem', color: '#999', fontStyle: 'italic' }}>
                              No photos available
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="tractors-section">
                      <div style={{ fontSize: '0.75rem', color: '#999', fontStyle: 'italic' }}>
                        No tractors added
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            )
          ) : (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p>No customers found for the selected period</p>
              <button className="add-btn" onClick={() => navigate('/add-existing-owner')}>
                Add Customer
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Tractor Images Carousel Modal */}
      {carouselData && (
        <div className="carousel-modal" onClick={() => setCarouselData(null)}>
          <div className="carousel-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="carousel-close"
              onClick={() => setCarouselData(null)}
              aria-label="Close"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            
            <div className="carousel-header">
              <h2 className="carousel-customer-name">
                {carouselData.customer.first_name} {carouselData.customer.middle_name || ''} {carouselData.customer.last_name}
              </h2>
              <p className="carousel-customer-mobile">📱 {carouselData.customer.mobile}</p>
            </div>

            {carouselData.allPhotos && carouselData.allPhotos.length > 0 && (() => {
              const currentIndex = carouselData.currentPhotoIndex !== undefined ? carouselData.currentPhotoIndex : 0
              return (
              <div className="carousel-body">
                <div className="carousel-image-container">
                  <button 
                    className="carousel-nav-btn carousel-prev"
                    onClick={() => {
                      const newIndex = currentIndex > 0 
                        ? currentIndex - 1 
                        : carouselData.allPhotos.length - 1
                      setCarouselData({...carouselData, currentPhotoIndex: newIndex})
                    }}
                    aria-label="Previous"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  
                  {(() => {
                    const currentPhoto = carouselData.allPhotos[currentIndex]
                    if (!currentPhoto) return null
                    
                    const getApiBaseUrl = () => {
                      const envUrl = import.meta.env.VITE_API_URL
                      if (envUrl && !envUrl.includes('localhost')) {
                        return envUrl.replace(/\/api\/?$/, '')
                      }
                      const hostname = window.location.hostname
                      if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
                        return `http://${hostname}:8000`
                      }
                      return envUrl ? envUrl.replace(/\/api\/?$/, '') : 'http://localhost:8000'
                    }
                    
                    const API_BASE = getApiBaseUrl()
                    let photoPath = currentPhoto.photo_url || ''
                    
                    if (!photoPath.startsWith('/api/uploads/tractors/')) {
                      if (photoPath.startsWith('/uploads/tractors/')) {
                        photoPath = '/api' + photoPath
                      } else if (photoPath.startsWith('/tractors/')) {
                        photoPath = '/api/uploads' + photoPath
                      } else if (photoPath.startsWith('/')) {
                        photoPath = '/api/uploads/tractors' + photoPath
                      } else {
                        photoPath = '/api/uploads/tractors/' + photoPath
                      }
                    }
                    
                    const imageUrl = `${API_BASE}${photoPath}`
                    
                    return (
                      <img 
                        src={imageUrl}
                        alt={`${currentPhoto.tractor?.brand || ''} ${currentPhoto.tractor?.model || ''} - Photo ${currentIndex + 1}`}
                        className="carousel-main-image"
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                    )
                  })()}
                  
                  <button 
                    className="carousel-nav-btn carousel-next"
                    onClick={() => {
                      const newIndex = currentIndex < carouselData.allPhotos.length - 1
                        ? currentIndex + 1
                        : 0
                      setCarouselData({...carouselData, currentPhotoIndex: newIndex})
                    }}
                    aria-label="Next"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                
                <div className="carousel-info">
                  {(() => {
                    const currentPhoto = carouselData.allPhotos[currentIndex]
                    if (!currentPhoto || !currentPhoto.tractor) return null
                    
                    return (
                      <div className="carousel-tractor-info">
                        <h3 className="carousel-tractor-title">
                          {currentPhoto.tractor.brand} {currentPhoto.tractor.model}
                        </h3>
                        <div className="carousel-tractor-details">
                          {currentPhoto.tractor.purpose_for_use && (
                            <div className="detail-row">
                              <span className="detail-label">Purpose:</span>
                              <span className="detail-value">{currentPhoto.tractor.purpose_for_use}</span>
                            </div>
                          )}
                          {currentPhoto.tractor.purchased_from && (
                            <div className="detail-row">
                              <span className="detail-label">Purchased From:</span>
                              <span className="detail-value">{currentPhoto.tractor.purchased_from}</span>
                            </div>
                          )}
                          {currentPhoto.tractor.purchase_price && (
                            <div className="detail-row">
                              <span className="detail-label">Purchase Price:</span>
                              <span className="detail-value">₹{parseFloat(currentPhoto.tractor.purchase_price).toLocaleString('en-IN')}</span>
                            </div>
                          )}
                          {currentPhoto.tractor.notes && (
                            <div className="detail-row">
                              <span className="detail-label">Notes:</span>
                              <span className="detail-value">{currentPhoto.tractor.notes}</span>
                            </div>
                          )}
                        </div>
                        <div className="carousel-photo-counter">
                          Photo {currentIndex + 1} of {carouselData.allPhotos.length}
                        </div>
                      </div>
                    )
                  })()}
                </div>
                
                {/* Thumbnail strip */}
                {carouselData.allPhotos.length > 1 && (
                  <div className="carousel-thumbnails-strip">
                    {carouselData.allPhotos.map((photo, idx) => {
                      const getApiBaseUrl = () => {
                        const envUrl = import.meta.env.VITE_API_URL
                        if (envUrl && !envUrl.includes('localhost')) {
                          return envUrl.replace(/\/api\/?$/, '')
                        }
                        const hostname = window.location.hostname
                        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
                          return `http://${hostname}:8000`
                        }
                        return envUrl ? envUrl.replace(/\/api\/?$/, '') : 'http://localhost:8000'
                      }
                      
                      const API_BASE = getApiBaseUrl()
                      let photoPath = photo.photo_url || ''
                      
                      if (!photoPath.startsWith('/api/uploads/tractors/')) {
                        if (photoPath.startsWith('/uploads/tractors/')) {
                          photoPath = '/api' + photoPath
                        } else if (photoPath.startsWith('/tractors/')) {
                          photoPath = '/api/uploads' + photoPath
                        } else if (photoPath.startsWith('/')) {
                          photoPath = '/api/uploads/tractors' + photoPath
                        } else {
                          photoPath = '/api/uploads/tractors/' + photoPath
                        }
                      }
                      
                      const imageUrl = `${API_BASE}${photoPath}`
                      
                      return (
                        <img
                          key={photo.id || idx}
                          src={imageUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          className={`carousel-thumbnail ${currentIndex === idx ? 'active' : ''}`}
                          onClick={() => setCarouselData({...carouselData, currentPhotoIndex: idx})}
                          onError={(e) => {
                            e.target.style.display = 'none'
                          }}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
              )
            })()}
          </div>
        </div>
      )}

      {/* Image Lightbox/Modal (legacy - for grid view) */}
      {selectedImage && (
        <div className="image-lightbox" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="lightbox-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close"
            >
              ×
            </button>
            <img 
              src={selectedImage.url} 
              alt={selectedImage.alt}
              className="lightbox-image"
            />
            {selectedImage.tractor && (
              <div className="lightbox-info">
                <p className="lightbox-title">
                  {selectedImage.tractor.brand} {selectedImage.tractor.model}
                </p>
                {selectedImage.tractor.purpose_for_use && (
                  <p className="lightbox-subtitle">Purpose: {selectedImage.tractor.purpose_for_use}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomersList

