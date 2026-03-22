import React, { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { enquiryAPI, followUpAPI, getCurrentUser } from '../services/api'
import FollowUpModal from '../components/FollowUpModal'
import './EnquiryDetail.css'

const EnquiryDetail = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [enquiry, setEnquiry] = useState(null)
  const [followUps, setFollowUps] = useState([])
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    loadEnquiryData()
  }, [id, navigate])

  const getBackPath = () => {
    const from = location.state?.from
    if (from) return from
    const currentUser = getCurrentUser()
    if (currentUser?.role === 'admin') return '/admin'
    return '/enquiries'
  }

  const loadEnquiryData = async () => {
    try {
      setLoading(true)
      const [enquiryData, followUpsData] = await Promise.all([
        enquiryAPI.getById(id),
        followUpAPI.getByEnquiryId(id)
      ])
      setEnquiry(enquiryData)
      setFollowUps(followUpsData || [])
    } catch (error) {
      console.error('Failed to load enquiry data:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      } else {
        alert('Failed to load enquiry details')
        navigate(getBackPath())
      }
    } finally {
      setLoading(false)
    }
  }

  const handleFollowUpAdded = () => {
    setShowFollowUpModal(false)
    loadEnquiryData() // Reload to get updated follow-ups
  }

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'hot':
        return '#E5223E'
      case 'warm':
        return '#FF9800'
      case 'cold':
        return '#2196F3'
      default:
        return '#666'
    }
  }

  const getEnquiryTypeLabel = (type) => {
    switch (type) {
      case 'new_purchase':
        return 'New Purchase'
      case 'repair':
        return 'Repair'
      case 'service':
        return 'Service'
      default:
        return type
    }
  }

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

  const formatDateOnly = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const isEnquiryClosed = () => {
    return enquiry?.status === 'won' || enquiry?.status === 'lost'
  }

  if (loading) {
    return (
      <div className="enquiry-detail-page">
        <div className="loading-state">Loading enquiry details...</div>
      </div>
    )
  }

  if (!enquiry) {
    return (
      <div className="enquiry-detail-page">
        <div className="error-state">Enquiry not found</div>
      </div>
    )
  }

  return (
    <div className="enquiry-detail-page">
      <header className="page-header">
        <div className="header-content">
          <button className="back-btn" onClick={() => navigate(getBackPath())}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back
          </button>
          <h1 className="page-title">Enquiry Details</h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main className="page-main">
        {/* Enquiry Information */}
        <section className="detail-section">
          <div className="section-header">
            <h2 className="section-title">Enquiry Information</h2>
            {!isEnquiryClosed() && (
              <button 
                className="add-followup-btn"
                onClick={() => setShowFollowUpModal(true)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Add Follow-up
              </button>
            )}
          </div>

          <div className="enquiry-info-grid">
            <div className="info-item">
              <label>Customer</label>
              <div className="info-value">
                {enquiry.first_name} {enquiry.middle_name || ''} {enquiry.last_name}
              </div>
            </div>

            <div className="info-item">
              <label>Mobile</label>
              <div className="info-value">{enquiry.mobile || 'N/A'}</div>
            </div>

            <div className="info-item">
              <label>Address</label>
              <div className="info-value">{enquiry.address || 'N/A'}</div>
            </div>

            <div className="info-item">
              <label>Enquiry Type</label>
              <div className="info-value">{getEnquiryTypeLabel(enquiry.enquiry_type)}</div>
            </div>

            <div className="info-item">
              <label>Priority</label>
              <div className="info-value">
                <span 
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(enquiry.priority) }}
                >
                  {enquiry.priority?.toUpperCase() || 'N/A'}
                </span>
              </div>
            </div>

            <div className="info-item">
              <label>Model</label>
              <div className="info-value">{enquiry.mahindra_model || 'N/A'}</div>
            </div>

            <div className="info-item">
              <label>Quantity</label>
              <div className="info-value">{enquiry.quantity || 'N/A'}</div>
            </div>

            <div className="info-item">
              <label>Status</label>
              <div className="info-value">
                <span className={`status-badge ${enquiry.status}`}>
                  {enquiry.status === 'won' ? 'Won' : 
                   enquiry.status === 'lost' ? 'Lost' : 
                   enquiry.status === 'in_progress' ? 'In Progress' : 
                   enquiry.status?.replace('_', ' ').toUpperCase() || 'Pending'}
                </span>
              </div>
            </div>

            {enquiry.tractor_location && (
              <div className="info-item">
                <label>Tractor Location</label>
                <div className="info-value">{enquiry.tractor_location}</div>
              </div>
            )}

            {enquiry.registration_state_preference && (
              <div className="info-item">
                <label>Registration State</label>
                <div className="info-value">{enquiry.registration_state_preference}</div>
              </div>
            )}

            {enquiry.payment_mode && (
              <div className="info-item">
                <label>Payment Mode</label>
                <div className="info-value">
                  <span className={`payment-badge ${enquiry.payment_mode}`}>
                    {enquiry.payment_mode === 'cash' ? 'Cash' : 'Finance'}
                  </span>
                </div>
              </div>
            )}

            <div className="info-item">
              <label>Created On</label>
              <div className="info-value">{formatDate(enquiry.created_at)}</div>
            </div>

            {enquiry.next_follow_up_date && (
              <div className="info-item">
                <label>Next Follow-up</label>
                <div className="info-value highlight">{formatDateOnly(enquiry.next_follow_up_date)}</div>
              </div>
            )}
          </div>
        </section>

        {/* Follow-up History */}
        <section className="detail-section">
          <h2 className="section-title">Follow-up History</h2>
          
          {followUps.length === 0 ? (
            <div className="empty-state">
              <p>No follow-ups yet. Click "Add Follow-up" to start tracking conversations.</p>
            </div>
          ) : (
            <div className="followups-timeline">
              {followUps.map((followUp, index) => (
                <div key={followUp.id} className="followup-item">
                  <div className="followup-timeline-marker"></div>
                  <div className="followup-content">
                    <div className="followup-header">
                      <div className="followup-date">
                        {formatDate(followUp.created_at)}
                      </div>
                      {followUp.follow_up_date && (
                        <div className="followup-scheduled">
                          Scheduled: {formatDateOnly(followUp.follow_up_date)} 
                          {followUp.follow_up_time && ` at ${followUp.follow_up_time.substring(0, 5)}`}
                        </div>
                      )}
                    </div>
                    
                    {followUp.notes && (
                      <div className="followup-notes">
                        <strong>Notes:</strong> {followUp.notes}
                      </div>
                    )}

                    {followUp.closure_status && followUp.closure_status !== 'open' && (
                      <div className="followup-closure">
                        <strong>Closure:</strong> {followUp.closure_status === 'won' ? 'Won' : 'Lost'}
                        {followUp.closure_reason && (
                          <span className="closure-reason"> - {followUp.closure_reason.replace('_', ' ')}</span>
                        )}
                      </div>
                    )}

                    {followUp.assigned_to_name && (
                      <div className="followup-assigned">
                        By: {followUp.assigned_to_name}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showFollowUpModal && (
        <FollowUpModal
          enquiry={enquiry}
          onClose={() => setShowFollowUpModal(false)}
          onSuccess={handleFollowUpAdded}
        />
      )}
    </div>
  )
}

export default EnquiryDetail

