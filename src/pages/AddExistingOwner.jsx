import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { customerAPI, enquiryAPI, tractorModelsAPI, uploadAPI } from '../services/api'
import SearchableSelect from '../components/SearchableSelect'
import './AddExistingOwner.css'

const AddExistingOwner = () => {
  const navigate = useNavigate()
  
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

  // Customer details
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    address: '',
    mobile: '',
  })

  // Tractors state
  const [tractors, setTractors] = useState([
    { 
      id: 1, 
      brand: '', 
      model: '', 
      purposeForUse: '', 
      purchasedFrom: '', 
      purchasePrice: '',
      photos: [],
      notes: ''
    }
  ])

  // Enquiry state
  const [enquiry, setEnquiry] = useState({
    newPurchase: false,
    repair: false,
    service: false,
    mahindraModel: '',
    quantity: '',
    priority: '',
    purchaseTimeframe: '',
    trolley: false,
    implements: false,
  })

  // Mobile duplicate check
  const [mobileCheck, setMobileCheck] = useState({ checking: false, exists: false, existingData: null })

  // Tractor brands and models from API
  const [brands, setBrands] = useState([])
  const [modelsByBrand, setModelsByBrand] = useState({}) // { 'Mahindra': [...], 'John Deere': [...] }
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

  // Function to capture location (same logic as New Enquiry)
  const captureLocation = () => {
    setLocationError('')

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

    captureLocation()
  }, [])

  // Load brands and models from API
  useEffect(() => {
    loadBrandsAndModels()
  }, [])

  const loadBrandsAndModels = async () => {
    try {
      // Load brands
      const brandsList = await tractorModelsAPI.getBrands()
      setBrands(brandsList)

      // Load Mahindra models (for enquiry section)
      const mahindraList = await tractorModelsAPI.getModelsByBrand('Mahindra')
      setMahindraModels(mahindraList)
    } catch (error) {
      console.error('Failed to load brands/models:', error)
    }
  }

  // Load models when brand is selected
  const loadModelsForBrand = async (brand) => {
    if (!brand) return

    // Check if already loaded
    if (modelsByBrand[brand]) {
      return
    }

    try {
      const models = await tractorModelsAPI.getModelsByBrand(brand)
      setModelsByBrand(prev => ({
        ...prev,
        [brand]: models
      }))
    } catch (error) {
      console.error(`Failed to load models for ${brand}:`, error)
    }
  }

  // Check mobile number duplicate
  const handleMobileBlur = async () => {
    if (!formData.mobile || formData.mobile.length < 10) return

    setMobileCheck({ checking: true, exists: false, existingData: null })
    
    try {
      const response = await customerAPI.checkMobile(formData.mobile)
      
      if (response.exists && response.customer) {
        const customer = response.customer
        setMobileCheck({ 
          checking: false, 
          exists: true, 
          existingData: {
            ...customer,
            name: `${customer.first_name || ''} ${customer.middle_name || ''} ${customer.last_name || ''}`.trim()
          }
        })
      } else {
        setMobileCheck({ checking: false, exists: false, existingData: null })
      }
    } catch (error) {
      console.error('Error checking mobile:', error)
      setMobileCheck({ checking: false, exists: false, existingData: null })
    }
  }

  const loadExistingData = () => {
    if (mobileCheck.existingData) {
      const customer = mobileCheck.existingData
      setFormData({
        ...formData,
        firstName: customer.first_name || '',
        middleName: customer.middle_name || '',
        lastName: customer.last_name || '',
        address: customer.address || '',
      })
      setMobileCheck({ checking: false, exists: false, existingData: null })
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addTractor = () => {
    setTractors([...tractors, {
      id: Date.now(),
      brand: '',
      model: '',
      purposeForUse: '',
      purchasedFrom: '',
      purchasePrice: '',
      photos: [],
      notes: ''
    }])
  }

  const removeTractor = (id) => {
    if (tractors.length > 1) {
      setTractors(tractors.filter(t => t.id !== id))
    }
  }

  const updateTractor = async (id, field, value) => {
    if (field === 'brand') {
      // Load models for the selected brand
      await loadModelsForBrand(value)
      // Clear model when brand changes
      setTractors(tractors.map(t => 
        t.id === id ? { ...t, [field]: value, model: '' } : t
      ))
    } else {
      setTractors(tractors.map(t => 
        t.id === id ? { ...t, [field]: value } : t
      ))
    }
  }

  // Check if device is mobile
  const isMobileDevice = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.innerWidth <= 768)
  }

  // Direct camera capture for mobile
  const capturePhotoFromCamera = async (tractorId) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Fallback to file input if camera API not available
      document.getElementById(`tractor-photo-input-${tractorId}`).click()
      return
    }

    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment' // Use rear camera
        } 
      })
      
      // Create video element to show camera preview
      const video = document.createElement('video')
      video.srcObject = stream
      video.play()
      video.style.width = '100%'
      video.style.maxWidth = '400px'
      video.style.borderRadius = '8px'

      // Create container for preview
      const container = document.createElement('div')
      container.style.position = 'fixed'
      container.style.top = '0'
      container.style.left = '0'
      container.style.width = '100%'
      container.style.height = '100%'
      container.style.backgroundColor = 'rgba(0,0,0,0.9)'
      container.style.zIndex = '10000'
      container.style.display = 'flex'
      container.style.flexDirection = 'column'
      container.style.alignItems = 'center'
      container.style.justifyContent = 'center'
      container.style.gap = '20px'
      container.style.padding = '20px'

      // Capture button
      const captureBtn = document.createElement('button')
      captureBtn.textContent = 'Capture Photo'
      captureBtn.style.padding = '15px 30px'
      captureBtn.style.fontSize = '16px'
      captureBtn.style.backgroundColor = '#E5223E'
      captureBtn.style.color = 'white'
      captureBtn.style.border = 'none'
      captureBtn.style.borderRadius = '8px'
      captureBtn.style.cursor = 'pointer'
      captureBtn.style.fontWeight = 'bold'

      // Cancel button
      const cancelBtn = document.createElement('button')
      cancelBtn.textContent = 'Cancel'
      cancelBtn.style.padding = '15px 30px'
      cancelBtn.style.fontSize = '16px'
      cancelBtn.style.backgroundColor = '#666'
      cancelBtn.style.color = 'white'
      cancelBtn.style.border = 'none'
      cancelBtn.style.borderRadius = '8px'
      cancelBtn.style.cursor = 'pointer'

      // Button container
      const btnContainer = document.createElement('div')
      btnContainer.style.display = 'flex'
      btnContainer.style.gap = '10px'
      btnContainer.appendChild(captureBtn)
      btnContainer.appendChild(cancelBtn)

      container.appendChild(video)
      container.appendChild(btnContainer)
      document.body.appendChild(container)

      // Helper function to compress image
      const compressImage = (canvas, maxWidth = 1920, maxHeight = 1920, quality = 0.7, maxSizeMB = 1.8) => {
        return new Promise((resolve) => {
          let width = canvas.width
          let height = canvas.height
          
          // Resize if too large
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height)
            width = width * ratio
            height = height * ratio
          }
          
          const resizedCanvas = document.createElement('canvas')
          resizedCanvas.width = width
          resizedCanvas.height = height
          const ctx = resizedCanvas.getContext('2d')
          ctx.drawImage(canvas, 0, 0, width, height)
          
          // Try different quality levels to get under maxSizeMB
          const tryCompress = (qty) => {
            resizedCanvas.toBlob((blob) => {
              if (blob && blob.size <= maxSizeMB * 1024 * 1024) {
                resolve(blob)
              } else if (qty > 0.3) {
                // Try lower quality
                tryCompress(qty - 0.1)
              } else {
                // If still too large even at 0.3 quality, resize more
                if (width > 1280 || height > 1280) {
                  const newRatio = Math.min(1280 / width, 1280 / height)
                  width = width * newRatio
                  height = height * newRatio
                  resizedCanvas.width = width
                  resizedCanvas.height = height
                  const newCtx = resizedCanvas.getContext('2d')
                  newCtx.drawImage(canvas, 0, 0, width, height)
                }
                resizedCanvas.toBlob(resolve, 'image/jpeg', 0.5)
              }
            }, 'image/jpeg', qty)
          }
          
          tryCompress(quality)
        })
      }
      
      // Capture photo
      const capturePhoto = async () => {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0)

        try {
          const blob = await compressImage(canvas)
          if (blob) {
            console.log('Compressed image size:', (blob.size / 1024 / 1024).toFixed(2), 'MB')
            const file = new File([blob], `tractor-photo-${Date.now()}.jpg`, { type: 'image/jpeg' })
            setTractors(tractors.map(t => {
              if (t.id === tractorId) {
                const newPhotos = [...(t.photos || []), file]
                return { ...t, photos: newPhotos }
              }
              return t
            }))
          }
        } catch (error) {
          console.error('Error compressing image:', error)
          alert('Failed to process image. Please try again.')
        }

        // Cleanup
        stream.getTracks().forEach(track => track.stop())
        document.body.removeChild(container)
      }

      captureBtn.onclick = capturePhoto
      cancelBtn.onclick = () => {
        stream.getTracks().forEach(track => track.stop())
        document.body.removeChild(container)
      }

      // Also allow tapping on video to capture (common mobile pattern)
      video.onclick = capturePhoto

    } catch (error) {
      console.error('Error accessing camera:', error)
      alert('Unable to access camera. Please use file picker instead.')
      // Fallback to file input
      document.getElementById(`tractor-photo-input-${tractorId}`).click()
    }
  }

  // Helper function to compress image file
  const compressImageFile = (file, maxWidth = 1920, maxHeight = 1920, quality = 0.7, maxSizeMB = 1.8) => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        resolve(file) // Return as-is if not an image
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          let width = img.width
          let height = img.height
          
          // Resize if too large
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height)
            width = width * ratio
            height = height * ratio
          }
          
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, width, height)
          
          // Try different quality levels to get under maxSizeMB
          const tryCompress = (qty) => {
            canvas.toBlob((blob) => {
              if (blob && blob.size <= maxSizeMB * 1024 * 1024) {
                const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), { type: 'image/jpeg' })
                resolve(compressedFile)
              } else if (qty > 0.3) {
                // Try lower quality
                tryCompress(qty - 0.1)
              } else {
                // If still too large, resize more
                if (width > 1280 || height > 1280) {
                  const newRatio = Math.min(1280 / width, 1280 / height)
                  width = width * newRatio
                  height = height * newRatio
                  canvas.width = width
                  canvas.height = height
                  const newCtx = canvas.getContext('2d')
                  newCtx.drawImage(img, 0, 0, width, height)
                }
                canvas.toBlob((blob) => {
                  const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), { type: 'image/jpeg' })
                  resolve(compressedFile)
                }, 'image/jpeg', 0.5)
              }
            }, 'image/jpeg', qty)
          }
          
          tryCompress(quality)
        }
        img.onerror = () => reject(new Error('Failed to load image'))
        img.src = e.target.result
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  const handleTractorPhotoCapture = async (tractorId, e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    try {
      // Compress all images
      const compressedFiles = await Promise.all(
        files.map(file => compressImageFile(file).catch(err => {
          console.error('Error compressing file:', file.name, err)
          return file // Return original if compression fails
        }))
      )
      
      // Log compressed sizes
      compressedFiles.forEach((file, idx) => {
        if (file !== files[idx]) {
          console.log(`Compressed ${files[idx].name}: ${(files[idx].size / 1024 / 1024).toFixed(2)}MB -> ${(file.size / 1024 / 1024).toFixed(2)}MB`)
        }
      })

      setTractors(tractors.map(t => {
        if (t.id === tractorId) {
          const newPhotos = [...(t.photos || []), ...compressedFiles]
          return { ...t, photos: newPhotos }
        }
        return t
      }))
    } catch (error) {
      console.error('Error processing photos:', error)
      alert('Error processing photos. Please try again.')
    }
    
    // Reset input
    e.target.value = ''
  }

  const removeTractorPhoto = (tractorId, photoIndex) => {
    setTractors(tractors.map(t => {
      if (t.id === tractorId) {
        const updatedPhotos = [...(t.photos || [])]
        updatedPhotos.splice(photoIndex, 1)
        return { ...t, photos: updatedPhotos }
      }
      return t
    }))
  }

  const handleEnquiryChange = (field, value) => {
    setEnquiry(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.firstName || !formData.lastName || !formData.mobile || !formData.address) {
      alert('Please fill in all required customer details')
      return
    }

    // Validate tractors - only if partially filled
    // If user started filling a tractor, all required fields must be completed
    const incompleteTractors = tractors.some(t => (t.brand || t.model || t.purposeForUse) && (!t.brand || !t.model || !t.purposeForUse))
    if (incompleteTractors) {
      alert('Please complete all required fields (Brand, Model, Purpose for Use) for each tractor, or remove incomplete tractors')
      return
    }
    
    // Tractors are optional - filter out empty ones
    const validTractors = tractors.filter(t => t.brand && t.model && t.purposeForUse)

    try {
      // Process tractors only if there are valid ones
      const processedTractors = validTractors.length > 0 ? await Promise.all(validTractors.map(async (t) => {
        // Upload photos if any
        let photoUrls = []
        if (t.photos && t.photos.length > 0) {
          console.log(`Uploading ${t.photos.length} photos for tractor ${t.brand} ${t.model}`)
          try {
            const uploadResponse = await uploadAPI.uploadTractorPhotos(t.photos)
            console.log('Upload response:', uploadResponse)
            photoUrls = uploadResponse.data?.urls || []
            console.log('Photo URLs:', photoUrls)
          } catch (error) {
            console.error('Error uploading photos:', error)
            console.error('Error details:', error.message, error.stack)
            alert(`Failed to upload photos for ${t.brand} ${t.model}: ${error.message}`)
            // Continue without photos if upload fails
          }
        } else {
          console.log(`No photos to upload for tractor ${t.brand} ${t.model}`)
        }

        return {
          brand: t.brand,
          model: t.model,
          purpose_for_use: t.purposeForUse,
          purchased_from: t.purchasedFrom || null,
          purchase_price: t.purchasePrice ? parseFloat(t.purchasePrice) : null,
          notes: t.notes || null,
          photos: photoUrls
        }
      })) : []
      
      // Prepare customer data
      const customerData = {
        first_name: formData.firstName,
        middle_name: formData.middleName || null,
        last_name: formData.lastName,
        mobile: formData.mobile,
        address: formData.address,
        location: location.lat && location.lng ? {
          latitude: location.lat,
          longitude: location.lng,
          area: location.area,
          city: location.city,
          state: location.state,
          full_address: location.address
        } : null,
        tractors: processedTractors // Can be empty array if no tractors added
      }

      console.log('Submitting customer data:', customerData)
      // Create customer
      const customerResponse = await customerAPI.create(customerData)
      console.log('Customer response:', customerResponse)
      
      if (customerResponse.success) {
        const customerId = customerResponse.data?.id || customerResponse.data
        console.log('Customer ID:', customerId)
        
        // If enquiry exists, create it
        if (enquiry.newPurchase || enquiry.repair || enquiry.service) {
          const enquiryType = enquiry.newPurchase ? 'new_purchase' : 
                             enquiry.repair ? 'repair' : 'service'
          
          const enquiryData = {
            customer_id: customerId,
            enquiry_type: enquiryType,
            mahindra_model: enquiry.mahindraModel || null,
            quantity: enquiry.quantity ? parseInt(enquiry.quantity) : 1,
            priority: enquiry.priority || 'warm',
            purchase_timeframe: enquiry.purchaseTimeframe || null,
            trolley: enquiry.trolley || false,
            implements: enquiry.implements || false
          }

          console.log('Submitting enquiry data:', enquiryData)
          const enquiryResponse = await enquiryAPI.create(enquiryData)
          console.log('Enquiry response:', enquiryResponse)
          
          if (!enquiryResponse.success) {
            alert('Customer created but enquiry failed: ' + (enquiryResponse.message || 'Unknown error'))
          }
        }

        alert('Customer and enquiry submitted successfully!')
        navigate('/dashboard')
      } else {
        alert(customerResponse.message || 'Failed to create customer. Please try again.')
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      alert(error.message || 'Failed to submit form. Please check console for details.')
    }
  }


  const showLocationError = locationError && !locationError.toLowerCase().includes('accuracy')

  return (
    <div className="add-owner-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">Add Customer</h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main className="page-main">
        <form onSubmit={handleSubmit} className="owner-form">
          {/* Customer Details Section */}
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

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number *</label>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleInputChange}
                onBlur={handleMobileBlur}
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />
              {mobileCheck.checking && (
                <span className="checking-text">Checking...</span>
              )}
              {mobileCheck.exists && mobileCheck.existingData && (
                <div className="duplicate-warning">
                  <p>This mobile number already exists in the database.</p>
                  <p><strong>Existing Customer:</strong> {mobileCheck.existingData.name}</p>
                  <button type="button" onClick={loadExistingData} className="load-btn">
                    Load Existing Data
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Tractors Section - Optional */}
          <section className="form-section">
            <div className="section-header">
              <h2 className="section-title">Tractors Owned (Optional)</h2>
              <button type="button" onClick={addTractor} className="add-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Add Tractor
              </button>
            </div>

            {tractors.map((tractor, index) => (
              <div key={tractor.id} className="tractor-card">
                <div className="tractor-header">
                  <h3>Tractor {index + 1}</h3>
                  {tractors.length > 1 && (
                    <button type="button" onClick={() => removeTractor(tractor.id)} className="remove-btn">
                      Remove
                    </button>
                  )}
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Brand *</label>
                    <SearchableSelect
                      value={tractor.brand}
                      onChange={(value) => updateTractor(tractor.id, 'brand', value)}
                      options={brands}
                      placeholder="Select Brand"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Model *</label>
                    <SearchableSelect
                      value={tractor.model}
                      onChange={(value) => updateTractor(tractor.id, 'model', value)}
                      options={tractor.brand ? (modelsByBrand[tractor.brand] || []) : []}
                      placeholder={tractor.brand ? "Select Model" : "Select Brand first"}
                      disabled={!tractor.brand}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Purpose for Use *</label>
                    <select
                      value={tractor.purposeForUse}
                      onChange={(e) => updateTractor(tractor.id, 'purposeForUse', e.target.value)}
                      required
                    >
                      <option value="">Select Purpose</option>
                      <option value="Trolley">Trolley</option>
                      <option value="Loader">Loader</option>
                      <option value="Farming">Farming</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Purchased From (Optional)</label>
                    <input
                      type="text"
                      value={tractor.purchasedFrom}
                      onChange={(e) => updateTractor(tractor.id, 'purchasedFrom', e.target.value)}
                      placeholder="Dealer name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Purchase Price (Optional)</label>
                    <input
                      type="number"
                      value={tractor.purchasePrice}
                      onChange={(e) => updateTractor(tractor.id, 'purchasePrice', e.target.value)}
                      placeholder="₹"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Tractor Photos (Optional - Multiple allowed)</label>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => capturePhotoFromCamera(tractor.id)}
                        className="camera-capture-btn"
                      >
                        📷 Take Photo with Camera
                      </button>
                      <input
                        type="file"
                        id={`tractor-photo-input-${tractor.id}`}
                        accept="image/*"
                        capture="environment"
                        multiple
                        onChange={(e) => handleTractorPhotoCapture(tractor.id, e)}
                        style={{ display: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById(`tractor-photo-input-${tractor.id}`).click()}
                        className="file-upload-btn"
                      >
                        📁 Choose from Gallery
                      </button>
                    </div>
                    {tractor.photos && tractor.photos.length > 0 && (
                      <div className="photo-preview-grid">
                        {tractor.photos.map((photo, idx) => (
                          <div key={idx} className="photo-preview-item">
                            <img 
                              src={URL.createObjectURL(photo)} 
                              alt={`Preview ${idx + 1}`}
                              className="photo-preview-img"
                            />
                            <button
                              type="button"
                              onClick={() => removeTractorPhoto(tractor.id, idx)}
                              className="remove-photo-btn"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label>Notes (Optional)</label>
                    <textarea
                      value={tractor.notes}
                      onChange={(e) => updateTractor(tractor.id, 'notes', e.target.value)}
                      placeholder="Additional notes about this tractor..."
                      rows="3"
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Enquiry Section */}
          <section className="form-section">
            <h2 className="section-title">Enquiry</h2>
            
            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.newPurchase}
                  onChange={(e) => handleEnquiryChange('newPurchase', e.target.checked)}
                />
                <span>New Purchase</span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.repair}
                  onChange={(e) => handleEnquiryChange('repair', e.target.checked)}
                />
                <span>Repair</span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={enquiry.service}
                  onChange={(e) => handleEnquiryChange('service', e.target.checked)}
                />
                <span>Service</span>
              </label>
            </div>

            {enquiry.newPurchase && (
              <div className="enquiry-expanded">
                <div className="form-row">
                  <div className="form-group">
                    <label>Mahindra Model *</label>
                    <SearchableSelect
                      value={enquiry.mahindraModel}
                      onChange={(value) => handleEnquiryChange('mahindraModel', value)}
                      options={mahindraModels}
                      placeholder="Select Mahindra Model"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Quantity *</label>
                    <input
                      type="number"
                      value={enquiry.quantity}
                      onChange={(e) => handleEnquiryChange('quantity', e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Priority *</label>
                    <select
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
                    <label>Purchase Timeframe *</label>
                    <select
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
                </div>
              </div>
            )}
          </section>

          {/* Location and Timestamp Section - Moved to Bottom */}
          <section className="form-section compact-section">
            <div className="section-header">
              <h2 className="section-title">Location & Timestamp (Auto-captured)</h2>
              <button 
                type="button" 
                onClick={captureLocation} 
                className="refresh-location-btn"
                title="Refresh location"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 4V10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M23 20V14H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Refresh Location
              </button>
            </div>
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
                  {!location.lat && <div style={{ color: '#6B7280', fontStyle: 'italic' }}>{location.address}</div>}
                </div>
                {showLocationError && (
                  <span className="error-text" style={{ display: 'block', fontSize: '0.875rem', lineHeight: '1.4', marginTop: '0.5rem' }}>{locationError}</span>
                )}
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
              Submit
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default AddExistingOwner

