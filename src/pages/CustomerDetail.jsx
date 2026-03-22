import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { customerAPI, getCurrentUser } from '../services/api'
import './CustomerDetail.css'

const CustomerDetail = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [customer, setCustomer] = useState(null)
  const [activePhoto, setActivePhoto] = useState(null)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    loadCustomer()
  }, [id, navigate])

  const getBackPath = () => {
    const from = location.state?.from
    if (from) return from
    const currentUser = getCurrentUser()
    if (currentUser?.role === 'admin') return '/admin'
    return '/customers'
  }

  const loadCustomer = async () => {
    try {
      setLoading(true)
      const data = await customerAPI.getById(id)
      setCustomer(data)
    } catch (error) {
      console.error('Failed to load customer:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      } else {
        alert('Failed to load customer details')
        navigate(getBackPath())
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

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

  if (loading) {
    return (
      <div className="customer-detail-page">
        <div className="loading-state">Loading customer details...</div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="customer-detail-page">
        <div className="error-state">Customer not found</div>
      </div>
    )
  }

  const latestLocation = customer.locations && customer.locations.length > 0
    ? customer.locations[0]
    : null
  const allPhotos = []
  if (customer.tractors && customer.tractors.length > 0) {
    customer.tractors.forEach((tractor) => {
      if (tractor.photos && tractor.photos.length > 0) {
        tractor.photos.forEach((photo) => {
          allPhotos.push({
            ...photo,
            tractor
          })
        })
      }
    })
  }

  return (
    <div className="customer-detail-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate(getBackPath())}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">Customer Details</h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main className="page-main">
        <section className="detail-section">
          <h2 className="section-title">Customer Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>Name</label>
              <div className="info-value">
                {customer.first_name || ''} {customer.middle_name || ''} {customer.last_name || ''}
              </div>
            </div>
            <div className="info-item">
              <label>Mobile</label>
              <div className="info-value">{customer.mobile || 'N/A'}</div>
            </div>
            <div className="info-item">
              <label>Address</label>
              <div className="info-value">{customer.address || 'N/A'}</div>
            </div>
            <div className="info-item">
              <label>Added On</label>
              <div className="info-value">{formatDate(customer.created_at)}</div>
            </div>
          </div>
        </section>

        <section className="detail-section">
          <h2 className="section-title">Tractors</h2>
          {customer.tractors && customer.tractors.length > 0 ? (
            <div className="tractor-list">
              {customer.tractors.map((tractor) => (
                <div key={tractor.id} className="tractor-card">
                  <div className="tractor-title">{tractor.brand} {tractor.model}</div>
                  <div className="tractor-meta">
                    {tractor.purpose_for_use && <span>Purpose: {tractor.purpose_for_use}</span>}
                    {tractor.purchased_from && <span>Purchased From: {tractor.purchased_from}</span>}
                  </div>
                  {tractor.purchase_price && (
                    <div className="tractor-price">₹{parseFloat(tractor.purchase_price).toLocaleString('en-IN')}</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No tractor details available</div>
          )}
        </section>

        <section className="detail-section">
          <h2 className="section-title">Captured Location</h2>
          {latestLocation ? (
            <div className="info-grid">
              <div className="info-item">
                <label>Address</label>
                <div className="info-value">{latestLocation.full_address || 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>Area</label>
                <div className="info-value">{latestLocation.area || 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>City</label>
                <div className="info-value">{latestLocation.city || 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>State</label>
                <div className="info-value">{latestLocation.state || 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>Latitude</label>
                <div className="info-value">{latestLocation.latitude ?? 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>Longitude</label>
                <div className="info-value">{latestLocation.longitude ?? 'N/A'}</div>
              </div>
              <div className="info-item">
                <label>Captured At</label>
                <div className="info-value">{formatDateTime(latestLocation.captured_at)}</div>
              </div>
            </div>
          ) : (
            <div className="empty-state">No location captured</div>
          )}
        </section>

        <section className="detail-section">
          <h2 className="section-title">Customer Images</h2>
          {allPhotos.length > 0 ? (
            <div className="photo-grid">
              {allPhotos.map((photo, idx) => {
                const photoPath = photo.photo_url || ''
                const imageUrl = photoPath.startsWith('http')
                  ? photoPath
                  : `${API_BASE}${photoPath}`
                const locationLabel = latestLocation?.full_address
                  || [latestLocation?.area, latestLocation?.city, latestLocation?.state]
                    .filter(Boolean)
                    .join(', ')
                return (
                  <div key={photo.id || idx} className="photo-card">
                    <button
                      type="button"
                      className="photo-btn"
                      onClick={() => setActivePhoto({
                        url: imageUrl,
                        tractor: photo.tractor
                      })}
                    >
                      <img src={imageUrl} alt="Tractor" className="photo-img" />
                    </button>
                    <div className="photo-meta">
                      <div className="photo-tractor">
                        {photo.tractor?.brand} {photo.tractor?.model}
                      </div>
                      {latestLocation && (
                        <>
                          {locationLabel && (
                            <div className="photo-location">{locationLabel}</div>
                          )}
                          <div className="photo-time">
                            Captured: {formatDateTime(latestLocation.captured_at)}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">No images available</div>
          )}
        </section>
      </main>

      {activePhoto && (
        <div className="photo-modal" onClick={() => setActivePhoto(null)}>
          <div className="photo-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="photo-modal-close"
              onClick={() => setActivePhoto(null)}
            >
              &times;
            </button>
            <img src={activePhoto.url} alt="Tractor" className="photo-modal-img" />
            {activePhoto.tractor && (
              <div className="photo-modal-caption">
                {activePhoto.tractor.brand} {activePhoto.tractor.model}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerDetail

