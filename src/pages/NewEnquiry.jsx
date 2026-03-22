import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { customerAPI, enquiryAPI, tractorModelsAPI } from '../services/api'
import SearchableSelect from '../components/SearchableSelect'
import './NewEnquiry.css'

const NewEnquiry = () => {
  const navigate = useNavigate()
  
  // Search state
  const [mobileSearch, setMobileSearch] = useState('')
  const [searching, setSearching] = useState(false)
  const [customerFound, setCustomerFound] = useState(false)
  const [existingCustomer, setExistingCustomer] = useState(null)
  const [searchAttempted, setSearchAttempted] = useState(false) // Track if search was performed

  // Location and timestamp state
  const [location, setLocation] = useState({ 
    lat: null, 
    lng: null, 
    address: 'Capturing...',
    area: '',
    city: '',
    state: ''
  })
  const [timestamp, setTimestamp] = useState('')
  const [locationError, setLocationError] = useState('')

  // Customer details (only if new customer)
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    address: '',
  })

  // Enquiry details
  const [enquiry, setEnquiry] = useState({
    mahindraModel: '',
    quantity: '',
    priority: '',
    purchaseTimeframe: '',
    trolley: false,
    implements: false,
    justdial: false,
    tractorLocation: '',
    registrationStatePreference: '',
    paymentMode: 'cash', // 'cash' or 'finance'
  })

  // Mahindra models from API
  const [mahindraModels, setMahindraModels] = useState([])

  // Reverse geocoding function
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`)
      const data = await response.json()
      
      return {
        area: data.locality || data.principalSubdivision || '',
        city: data.city || data.locality || '',
        state: data.principalSubdivision || data.countryName || '',
        fullAddress: `${data.locality || ''}, ${data.city || ''}, ${data.principalSubdivision || ''}`.replace(/^,\s*|,\s*$/g, '')
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error)
      return {
        area: '',
        city: '',
        state: '',
        fullAddress: ''
      }
    }
  }

  // Get location on component mount
  useEffect(() => {
    const now = new Date()
    setTimestamp(now.toLocaleString('en-IN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    }))

    if (navigator.geolocation) {
      // Optimized for fast location capture - use cached location if available
      const geoOptions = {
        enableHighAccuracy: false,  // Faster - use WiFi/cell tower location (much faster than GPS)
        timeout: 3000,              // 3 seconds timeout - fast response
        maximumAge: 600000          // Accept location cached up to 10 minutes (600000ms) - instant if available
      }
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          const accuracy = position.coords.accuracy
          
          console.log('Location captured:', { lat, lng, accuracy: `${accuracy}m` })
          
          // Show location immediately with coordinates while reverse geocoding
          setLocation({
            lat: lat,
            lng: lng,
            address: `Capturing address...`,
            area: '',
            city: '',
            state: ''
          })
          
          // Reverse geocode in background (non-blocking)
          try {
            const geoData = await reverseGeocode(lat, lng)
            
            console.log('Reverse geocoding result:', geoData)
            
            setLocation({
              lat: lat,
              lng: lng,
              address: geoData.fullAddress || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
              area: geoData.area,
              city: geoData.city,
              state: geoData.state
            })
            setLocationError('') // Clear any previous errors
          } catch (geoError) {
            console.error('Reverse geocoding error:', geoError)
            // Even if reverse geocoding fails, we have coordinates
            setLocation({
              lat: lat,
              lng: lng,
              address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
              area: '',
              city: '',
              state: ''
            })
            setLocationError('Location captured, but address lookup failed. Coordinates saved.')
          }
        },
        (error) => {
          console.error('Geolocation error:', error)
          let errorMessage = 'Unable to capture location.'
          
          // Check if we're on HTTP (not HTTPS) - mobile browsers require HTTPS for geolocation
          const isHttp = window.location.protocol === 'http:'
          const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
          const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              if (isMobileDevice && isHttp && !isLocalhost) {
                errorMessage = 'Location access requires HTTPS. Mobile browsers block geolocation on HTTP. Please allow location access in browser settings.'
              } else {
                errorMessage = 'Location permission denied. Please allow location access when prompted in your browser settings.'
              }
              break
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable. Please check your GPS/WiFi settings and try again.'
              break
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please check your GPS/WiFi connection and try again.'
              break
            default:
              errorMessage = 'Unable to capture location. Please check your device settings and try again.'
              break
          }
          
          setLocationError(errorMessage)
          setLocation({ lat: null, lng: null, address: 'Location not available', area: '', city: '', state: '' })
        },
        geoOptions
      )
    } else {
      setLocationError('Geolocation is not supported by your browser.')
      setLocation({ lat: null, lng: null, address: 'Not supported', area: '', city: '', state: '' })
    }
  }, [])

  // Load Mahindra models from API
  useEffect(() => {
    loadMahindraModels()
  }, [])

  const loadMahindraModels = async () => {
    try {
      const models = await tractorModelsAPI.getModelsByBrand('Mahindra')
      setMahindraModels(models)
    } catch (error) {
      console.error('Failed to load Mahindra models:', error)
    }
  }

  // Search for customer by mobile number
  const handleSearch = async () => {
    if (!mobileSearch || mobileSearch.length < 10) {
      alert('Please enter a valid 10-digit mobile number')
      return
    }

    setSearching(true)
    setSearchAttempted(true) // Mark that search was attempted
    setCustomerFound(false)
    setExistingCustomer(null)

    try {
      const response = await customerAPI.checkMobile(mobileSearch)
      console.log('Search response:', response)
      
      if (response.exists && response.customer) {
        const customer = response.customer
        console.log('Customer found:', customer)
        setExistingCustomer(customer)
        setCustomerFound(true)
        // Pre-populate form data
        setFormData({
          firstName: customer.first_name || '',
          middleName: customer.middle_name || '',
          lastName: customer.last_name || '',
          address: customer.address || ''
        })
      } else {
        setCustomerFound(false)
        setExistingCustomer(null)
        // Clear form if customer not found
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          address: ''
        })
      }
    } catch (error) {
      console.error('Error checking mobile:', error)
      setCustomerFound(false)
      setExistingCustomer(null)
    } finally {
      setSearching(false)
    }
  }

  // Reset search state when mobile number changes (to hide "not found" message while typing)
  const handleMobileSearchChange = (e) => {
    const value = e.target.value
    setMobileSearch(value)
    // Reset search state when user starts typing a new number
    if (value.length < 10) {
      setSearchAttempted(false)
      setCustomerFound(false)
      setExistingCustomer(null)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleEnquiryChange = (field, value) => {
    setEnquiry(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!customerFound && (!formData.firstName || !formData.lastName || !formData.address)) {
      alert('Please fill in all required customer details')
      return
    }

    if (!enquiry.mahindraModel || !enquiry.quantity || !enquiry.priority || !enquiry.purchaseTimeframe) {
      alert('Please fill in all required enquiry details')
      return
    }

    try {
      const enquiryData = {
        customer_id: customerFound && existingCustomer ? existingCustomer.id : null,
        enquiry_type: 'new_purchase',
        mahindra_model: enquiry.mahindraModel,
        quantity: parseInt(enquiry.quantity),
        priority: enquiry.priority,
        purchase_timeframe: enquiry.purchaseTimeframe,
        trolley: enquiry.trolley || false,
        implements: enquiry.implements || false,
        justdial: enquiry.justdial || false,
        tractor_location: enquiry.tractorLocation || '',
        registration_state_preference: enquiry.registrationStatePreference || '',
        payment_mode: enquiry.paymentMode || 'cash',
        // If customer doesn't exist, create new customer
        customer_data: !customerFound ? {
          first_name: formData.firstName,
          middle_name: formData.middleName || null,
          last_name: formData.lastName,
          mobile: mobileSearch,
          address: formData.address
        } : null,
        location: location.lat && location.lng ? {
          latitude: location.lat,
          longitude: location.lng,
          area: location.area,
          city: location.city,
          state: location.state,
          full_address: location.address
        } : null
      }

      console.log('Submitting enquiry:', enquiryData)
      const response = await enquiryAPI.create(enquiryData)
      console.log('Enquiry response:', response)
      
      if (response && response.success) {
        alert('Enquiry submitted successfully!')
        navigate('/dashboard')
      } else {
        const errorMsg = response?.message || 'Failed to submit enquiry. Please try again.'
        console.error('Enquiry creation failed:', response)
        alert(errorMsg)
      }
    } catch (error) {
      console.error('Error submitting enquiry:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response,
        name: error.name
      })
      
      // Show more detailed error message
      let errorMessage = 'Failed to submit enquiry.'
      if (error.message) {
        errorMessage += `\n\nError: ${error.message}`
      }
      if (error.response) {
        errorMessage += `\n\nResponse: ${JSON.stringify(error.response)}`
      }
      
      alert(errorMessage)
    }
  }

  return (
    <div className="new-enquiry-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">New Enquiry</h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main className="page-main">
        <form onSubmit={handleSubmit} className="enquiry-form">
          {/* Mobile Search Section */}
          <section className="form-section">
            <h2 className="section-title">Search Customer</h2>
            <div className="search-section">
              <div className="search-group">
                <label htmlFor="mobileSearch">Mobile Number *</label>
                <div className="search-input-group">
                  <input
                    type="tel"
                    id="mobileSearch"
                    value={mobileSearch}
                    onChange={handleMobileSearchChange}
                    placeholder="Enter 10-digit mobile number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                  <button 
                    type="button" 
                    onClick={handleSearch}
                    className="search-btn"
                    disabled={searching || !mobileSearch || mobileSearch.length < 10}
                  >
                    {searching ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>
              
              {customerFound && existingCustomer && (
                <div className="customer-found">
                  <div className="success-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Customer Found
                  </div>
                  <div className="customer-info">
                    <p><strong>Name:</strong> {[
                      existingCustomer.first_name,
                      existingCustomer.middle_name,
                      existingCustomer.last_name
                    ].filter(Boolean).join(' ') || 'N/A'}</p>
                    <p><strong>Address:</strong> {existingCustomer.address || 'N/A'}</p>
                  </div>
                </div>
              )}

              {searchAttempted && !customerFound && !searching && (
                <div className="customer-not-found">
                  <p>Customer not found. Please enter customer details below.</p>
                </div>
              )}
            </div>
          </section>

          {/* Customer Details Section - Only show if customer not found */}
          {!customerFound && (
            <section className="form-section">
              <h2 className="section-title">Customer Details</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name *</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="middleName">Middle Name</label>
                  <input
                    type="text"
                    id="middleName"
                    name="middleName"
                    value={formData.middleName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="address">Address *</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>
            </section>
          )}

          {/* Enquiry Details Section */}
          <section className="form-section">
            <h2 className="section-title">Enquiry Details</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="mahindraModel">Mahindra Model *</label>
                <SearchableSelect
                  value={enquiry.mahindraModel}
                  onChange={(value) => handleEnquiryChange('mahindraModel', value)}
                  options={mahindraModels}
                  placeholder="Select Mahindra Model"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="quantity">Quantity *</label>
                <input
                  type="number"
                  id="quantity"
                  value={enquiry.quantity}
                  onChange={(e) => handleEnquiryChange('quantity', e.target.value)}
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="priority">Priority *</label>
                <select
                  id="priority"
                  value={enquiry.priority}
                  onChange={(e) => handleEnquiryChange('priority', e.target.value)}
                  required
                >
                  <option value="">Select Priority</option>
                  <option value="hot">Hot</option>
                  <option value="warm">Warm</option>
                  <option value="cold">Cold</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="purchaseTimeframe">Purchase Timeframe *</label>
                <select
                  id="purchaseTimeframe"
                  value={enquiry.purchaseTimeframe}
                  onChange={(e) => handleEnquiryChange('purchaseTimeframe', e.target.value)}
                  required
                >
                  <option value="">Select Timeframe</option>
                  <option value="within-week">Within a week</option>
                  <option value="15-days">15 days</option>
                  <option value="more-than-15">More than 15 days</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tractorLocation">Tractor Location</label>
                <input
                  type="text"
                  id="tractorLocation"
                  placeholder="Enter tractor location"
                  value={enquiry.tractorLocation}
                  onChange={(e) => handleEnquiryChange('tractorLocation', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="registrationStatePreference">Registration State Preference</label>
                <input
                  type="text"
                  id="registrationStatePreference"
                  placeholder="Enter preferred registration state"
                  value={enquiry.registrationStatePreference}
                  onChange={(e) => handleEnquiryChange('registrationStatePreference', e.target.value)}
                />
              </div>
            </div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.trolley}
                  onChange={(e) => handleEnquiryChange('trolley', e.target.checked)}
                />
                <span>Trolley</span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.implements}
                  onChange={(e) => handleEnquiryChange('implements', e.target.checked)}
                />
                <span>Implements (apart from tractor enquiry)</span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.justdial}
                  onChange={(e) => handleEnquiryChange('justdial', e.target.checked)}
                />
                <span>Justdial Enquiry</span>
              </label>
            </div>

            <div className="form-group">
              <label>Payment Mode *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="paymentMode"
                    value="cash"
                    checked={enquiry.paymentMode === 'cash'}
                    onChange={(e) => handleEnquiryChange('paymentMode', e.target.value)}
                  />
                  <span>Cash</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="paymentMode"
                    value="finance"
                    checked={enquiry.paymentMode === 'finance'}
                    onChange={(e) => handleEnquiryChange('paymentMode', e.target.value)}
                  />
                  <span>Finance</span>
                </label>
              </div>
            </div>
          </section>

          {/* Location and Timestamp Section - Moved to End */}
          <section className="form-section compact-section">
            <h2 className="section-title">Location & Timestamp (Auto-captured)</h2>
            <div className="info-grid compact-grid">
              <div className="info-item">
                <label>Location</label>
                <div className="readonly-field compact-field">
                  {location.area && <div><strong>Area:</strong> {location.area}</div>}
                  {location.city && <div><strong>City:</strong> {location.city}</div>}
                  {location.state && <div><strong>State:</strong> {location.state}</div>}
                  {location.lat && location.lng && (
                    <div className="coordinates">
                      <strong>Coordinates:</strong> {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                    </div>
                  )}
                  {!location.lat && <div>{location.address}</div>}
                </div>
                {locationError && <span className="error-text">{locationError}</span>}
              </div>
              <div className="info-item">
                <label>Timestamp</label>
                <div className="readonly-field compact-field">{timestamp}</div>
              </div>
            </div>
          </section>

          {/* Submit Button */}
          <div className="form-actions">
            <button type="button" onClick={() => navigate('/dashboard')} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Submit Enquiry
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default NewEnquiry

