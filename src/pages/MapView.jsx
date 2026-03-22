import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { adminAPI, customerAPI, enquiryAPI, getCurrentUser } from '../services/api'
import 'leaflet/dist/leaflet.css'
import './MapView.css'

// Fix for default marker icons in React Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom icons for customers and enquiries using divIcon
const createCustomerIcon = () => {
  return L.divIcon({
    className: 'custom-marker customer-marker',
    html: `<div style="
      width: 32px;
      height: 32px;
      background: #E5223E;
      border: 3px solid white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      cursor: pointer;
    ">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
        <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z"/>
        <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22"/>
      </svg>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

const createEnquiryIcon = () => {
  return L.divIcon({
    className: 'custom-marker enquiry-marker',
    html: `<div style="
      width: 32px;
      height: 32px;
      background: #4D4D4F;
      border: 3px solid white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      cursor: pointer;
    ">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
        <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z"/>
      </svg>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

// Component to fit map bounds to all markers
function MapBounds({ bounds }) {
  const map = useMap()
  
  useEffect(() => {
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [map, bounds])
  
  return null
}

const MapView = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const currentUser = getCurrentUser()
  const isAdmin = currentUser?.role === 'admin'
  const [loading, setLoading] = useState(true)
  const [customers, setCustomers] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [showCustomers, setShowCustomers] = useState(true)
  const [showEnquiries, setShowEnquiries] = useState(true)
  const [bounds, setBounds] = useState(null)
  const [defaultCenter] = useState([28.5355, 77.3910]) // Default to Noida
  const [defaultZoom] = useState(10)
  const [salesmen, setSalesmen] = useState([])
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    month: '',
    salesmanId: ''
  })
  const getBackPath = () => {
    const from = location.state?.from
    if (from) return from
    if (currentUser?.role === 'admin') return '/admin'
    return '/dashboard'
  }


  useEffect(() => {
    loadMapData()
  }, [])

  useEffect(() => {
    if (isAdmin) {
      loadSalesmen()
    }
  }, [isAdmin])

  const loadSalesmen = async () => {
    try {
      const users = await adminAPI.getUsers()
      const salesmanUsers = (users || []).filter(user => user.role === 'salesman')
      setSalesmen(salesmanUsers)
    } catch (error) {
      console.error('Failed to load salesmen:', error)
    }
  }

  const buildParams = () => {
    const params = {}
    if (filters.from) params.from = filters.from
    if (filters.to) params.to = filters.to
    if (isAdmin && filters.salesmanId) params.salesman_id = filters.salesmanId
    return params
  }

  const loadMapData = async () => {
    try {
      setLoading(true)
      
      // Load customers with locations
      const customersData = await customerAPI.getMapData(buildParams())
      setCustomers(customersData || [])
      
      // Load enquiries with customer locations
      const enquiriesData = await enquiryAPI.getMapData(buildParams())
      setEnquiries(enquiriesData || [])
      
      // Calculate bounds to fit all markers
      const allLocations = []
      customersData?.forEach(c => {
        if (c.latitude && c.longitude) {
          allLocations.push([parseFloat(c.latitude), parseFloat(c.longitude)])
        }
      })
      enquiriesData?.forEach(e => {
        if (e.latitude && e.longitude) {
          allLocations.push([parseFloat(e.latitude), parseFloat(e.longitude)])
        }
      })
      
      if (allLocations.length > 0) {
        const bounds = L.latLngBounds(allLocations)
        setBounds(bounds)
      }
      
    } catch (error) {
      console.error('Failed to load map data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCustomerName = (customer) => {
    return `${customer.first_name || ''} ${customer.middle_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer'
  }

  const getEnquiryTypeLabel = (type) => {
    const types = {
      'new_purchase': 'New Purchase',
      'repair': 'Repair',
      'service': 'Service'
    }
    return types[type] || type
  }

  const getPriorityColor = (priority) => {
    const colors = {
      'high': '#E5223E',
      'medium': '#FFA500',
      'low': '#4CAF50'
    }
    return colors[priority] || '#6B7280'
  }

  const handleMonthChange = (value) => {
    if (!value) {
      setFilters(prev => ({ ...prev, month: '', from: '', to: '' }))
      return
    }
    const [yearStr, monthStr] = value.split('-')
    const year = parseInt(yearStr, 10)
    const month = parseInt(monthStr, 10)
    const lastDay = new Date(year, month, 0).getDate()
    const from = `${value}-01`
    const to = `${value}-${String(lastDay).padStart(2, '0')}`
    setFilters(prev => ({ ...prev, month: value, from, to }))
  }

  if (loading) {
    return (
      <div className="map-view">
        <div className="map-loading">
          <div className="loading-spinner"></div>
          <p>Loading map data...</p>
        </div>
      </div>
    )
  }

  const totalMarkers = (showCustomers ? customers.length : 0) + (showEnquiries ? enquiries.length : 0)

  return (
    <div className="map-view">
      {/* Header */}
      <header className="map-header">
        <div className="map-header-content">
          <button className="back-btn" onClick={() => navigate(getBackPath())}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="map-title">Customer & Enquiry Map</h1>
          <div className="map-filters">
            <label className="filter-checkbox">
              <input
                type="checkbox"
                checked={showCustomers}
                onChange={(e) => setShowCustomers(e.target.checked)}
              />
              <span>Customers ({customers.length})</span>
            </label>
            <label className="filter-checkbox">
              <input
                type="checkbox"
                checked={showEnquiries}
                onChange={(e) => setShowEnquiries(e.target.checked)}
              />
              <span>Enquiries ({enquiries.length})</span>
            </label>
          </div>
        </div>
        {isAdmin && (
          <div className="map-admin-filters">
            <div className="map-filter-group">
              <label>Month</label>
              <input
                type="month"
                value={filters.month}
                onChange={(e) => handleMonthChange(e.target.value)}
              />
            </div>
            <div className="map-filter-group">
              <label>From</label>
              <input
                type="date"
                value={filters.from}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  from: e.target.value,
                  month: ''
                }))}
              />
            </div>
            <div className="map-filter-group">
              <label>To</label>
              <input
                type="date"
                value={filters.to}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  to: e.target.value,
                  month: ''
                }))}
              />
            </div>
            <div className="map-filter-group">
              <label>Salesman</label>
              <select
                value={filters.salesmanId}
                onChange={(e) => setFilters(prev => ({ ...prev, salesmanId: e.target.value }))}
              >
                <option value="">All Salesmen</option>
                {salesmen.map(salesman => (
                  <option key={salesman.id} value={salesman.id}>
                    {salesman.name || salesman.username || `User ${salesman.id}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="map-filter-actions">
              <button className="map-filter-btn" onClick={loadMapData} disabled={loading}>
                Apply
              </button>
              <button
                className="map-filter-btn secondary"
                onClick={() => {
                  setFilters({ from: '', to: '', month: '', salesmanId: '' })
                  setTimeout(() => loadMapData(), 0)
                }}
                disabled={loading}
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Map Container */}
      <div className="map-container-wrapper">
        {totalMarkers === 0 ? (
          <div className="map-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 10C21 17 12 23 12 23S3 17 3 10C3 5.58172 6.58172 2 12 2C17.4183 2 21 5.58172 21 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h2>No Locations Found</h2>
            <p>Add customers or enquiries with location data to see them on the map.</p>
            <button className="primary-btn" onClick={() => navigate('/add-existing-owner')}>
              Add Customer
            </button>
          </div>
        ) : (
          <MapContainer
            center={defaultCenter}
            zoom={defaultZoom}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Fit bounds to all markers */}
            {bounds && <MapBounds bounds={bounds} />}
            
            {/* Customer Markers */}
            {showCustomers && customers.map((customer) => {
              if (!customer.latitude || !customer.longitude) return null
              
              return (
                <Marker
                  key={`customer-${customer.id}`}
                  position={[parseFloat(customer.latitude), parseFloat(customer.longitude)]}
                  icon={createCustomerIcon()}
                >
                  <Popup>
                    <div className="marker-popup">
                      <div className="popup-header customer">
                        <h3>Customer</h3>
                      </div>
                      <div className="popup-content">
                        <p className="popup-name">{getCustomerName(customer)}</p>
                        {customer.mobile && <p className="popup-mobile">📱 {customer.mobile}</p>}
                        {customer.address && <p className="popup-address">📍 {customer.address}</p>}
                        {customer.city && (
                          <p className="popup-location">
                            {customer.area && `${customer.area}, `}
                            {customer.city}
                            {customer.state && `, ${customer.state}`}
                          </p>
                        )}
                        {customer.full_address && (
                          <p className="popup-full-address">{customer.full_address}</p>
                        )}
                        <p className="popup-coords">
                          Lat: {parseFloat(customer.latitude).toFixed(6)}, 
                          Lng: {parseFloat(customer.longitude).toFixed(6)}
                        </p>
                        <button
                          className="popup-btn"
                          onClick={() => navigate(`/customers/${customer.id}`)}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
            
            {/* Enquiry Markers */}
            {showEnquiries && enquiries.map((enquiry) => {
              if (!enquiry.latitude || !enquiry.longitude) return null
              
              return (
                <Marker
                  key={`enquiry-${enquiry.id}`}
                  position={[parseFloat(enquiry.latitude), parseFloat(enquiry.longitude)]}
                  icon={createEnquiryIcon()}
                >
                  <Popup>
                    <div className="marker-popup">
                      <div className="popup-header enquiry" style={{ borderColor: getPriorityColor(enquiry.priority) }}>
                        <h3>Enquiry - {getEnquiryTypeLabel(enquiry.enquiry_type)}</h3>
                        {enquiry.priority && (
                          <span className="priority-badge" style={{ backgroundColor: getPriorityColor(enquiry.priority) }}>
                            {enquiry.priority}
                          </span>
                        )}
                      </div>
                      <div className="popup-content">
                        {enquiry.customer_id && (
                          <p className="popup-name">{getCustomerName(enquiry)}</p>
                        )}
                        {enquiry.mobile && <p className="popup-mobile">📱 {enquiry.mobile}</p>}
                        {enquiry.quantity && (
                          <p className="popup-quantity">Quantity: {enquiry.quantity}</p>
                        )}
                        {enquiry.status && (
                          <p className="popup-status">Status: <span className={`status-${enquiry.status}`}>{enquiry.status}</span></p>
                        )}
                        {enquiry.city && (
                          <p className="popup-location">
                            {enquiry.area && `${enquiry.area}, `}
                            {enquiry.city}
                            {enquiry.state && `, ${enquiry.state}`}
                          </p>
                        )}
                        <p className="popup-coords">
                          Lat: {parseFloat(enquiry.latitude).toFixed(6)}, 
                          Lng: {parseFloat(enquiry.longitude).toFixed(6)}
                        </p>
                        <button
                          className="popup-btn"
                          onClick={() => navigate(`/enquiries/${enquiry.id}`)}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>
        )}
      </div>

      {/* Legend */}
      <div className="map-legend">
        <div className="legend-item">
          <div className="legend-icon customer"></div>
          <span>Customers</span>
        </div>
        <div className="legend-item">
          <div className="legend-icon enquiry"></div>
          <span>Enquiries</span>
        </div>
        <div className="legend-stats">
          <span>Total: {totalMarkers} markers</span>
        </div>
      </div>
    </div>
  )
}

export default MapView

