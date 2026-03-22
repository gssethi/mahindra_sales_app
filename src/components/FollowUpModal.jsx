import React, { useState } from 'react'
import { followUpAPI } from '../services/api'
import './FollowUpModal.css'

const FollowUpModal = ({ enquiry, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState('')
  const [nextFollowUpDate, setNextFollowUpDate] = useState('')
  const [nextFollowUpTime, setNextFollowUpTime] = useState('10:00')
  const [action, setAction] = useState('continue') // 'continue' or 'close'
  const [closureStatus, setClosureStatus] = useState('won') // 'won' or 'lost'
  const [closureReason, setClosureReason] = useState('')

  const closureReasons = [
    { value: 'purchased_elsewhere', label: 'Purchased Elsewhere' },
    { value: 'price_issue', label: 'Price Issue' },
    { value: 'finance_issue', label: 'Finance Issue' },
    { value: 'postponed', label: 'Postponed' },
    { value: 'not_interested', label: 'Not Interested' }
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!notes.trim()) {
      alert('Please enter conversation notes/summary')
      return
    }

    if (action === 'continue' && !nextFollowUpDate) {
      alert('Please select next follow-up date')
      return
    }

    if (action === 'close' && closureStatus === 'lost' && !closureReason) {
      alert('Please select a closure reason for Lost')
      return
    }

    try {
      setLoading(true)

      const followUpData = {
        enquiry_id: enquiry.id,
        notes: notes.trim(),
        next_follow_up_date: action === 'continue' ? nextFollowUpDate : null,
        next_follow_up_time: action === 'continue' ? `${nextFollowUpTime}:00` : null,
        closure_status: action === 'close' ? closureStatus : null,
        closure_reason: action === 'close' && closureStatus === 'lost' ? closureReason : null
      }

      await followUpAPI.create(followUpData)
      onSuccess()
    } catch (error) {
      console.error('Failed to create follow-up:', error)
      alert(error.message || 'Failed to create follow-up. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Set default next follow-up date (tomorrow)
  React.useEffect(() => {
    if (action === 'continue' && !nextFollowUpDate) {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setNextFollowUpDate(tomorrow.toISOString().split('T')[0])
    }
  }, [action, nextFollowUpDate])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Add Follow-up</h2>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="followup-form">
          <div className="form-group">
            <label htmlFor="notes">
              Conversation Summary / Notes <span className="required">*</span>
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="5"
              placeholder="Enter details of your conversation with the customer..."
              required
            />
          </div>

          <div className="form-group">
            <label>Action</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="action"
                  value="continue"
                  checked={action === 'continue'}
                  onChange={(e) => setAction(e.target.value)}
                />
                <span>Continue Follow-up</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="action"
                  value="close"
                  checked={action === 'close'}
                  onChange={(e) => setAction(e.target.value)}
                />
                <span>Close Enquiry</span>
              </label>
            </div>
          </div>

          {action === 'continue' && (
            <>
              <div className="form-group">
                <label htmlFor="nextFollowUpDate">
                  Next Follow-up Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  id="nextFollowUpDate"
                  value={nextFollowUpDate}
                  onChange={(e) => setNextFollowUpDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="nextFollowUpTime">Next Follow-up Time</label>
                <input
                  type="time"
                  id="nextFollowUpTime"
                  value={nextFollowUpTime}
                  onChange={(e) => setNextFollowUpTime(e.target.value)}
                />
              </div>
            </>
          )}

          {action === 'close' && (
            <>
              <div className="form-group">
                <label>Closure Status</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="closureStatus"
                      value="won"
                      checked={closureStatus === 'won'}
                      onChange={(e) => {
                        setClosureStatus(e.target.value)
                        setClosureReason('')
                      }}
                    />
                    <span className="closure-won">Won</span>
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="closureStatus"
                      value="lost"
                      checked={closureStatus === 'lost'}
                      onChange={(e) => setClosureStatus(e.target.value)}
                    />
                    <span className="closure-lost">Lost</span>
                  </label>
                </div>
              </div>

              {closureStatus === 'lost' && (
                <div className="form-group">
                  <label htmlFor="closureReason">
                    Closure Reason <span className="required">*</span>
                  </label>
                  <select
                    id="closureReason"
                    value={closureReason}
                    onChange={(e) => setClosureReason(e.target.value)}
                    required
                  >
                    <option value="">Select reason</option>
                    {closureReasons.map(reason => (
                      <option key={reason.value} value={reason.value}>
                        {reason.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FollowUpModal

