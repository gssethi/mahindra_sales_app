import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminAPI, authAPI, getCurrentUser } from '../services/api'
import './Admin.css'
import './ManageUsers.css'

const ManageUsers = () => {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [user, setUser] = useState(null)
  const [showAddUser, setShowAddUser] = useState(false)
  const [showAddAdmin, setShowAddAdmin] = useState(false)

  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    name: '',
    role: 'salesman'
  })

  const [newAdmin, setNewAdmin] = useState({
    username: '',
    password: '',
    name: ''
  })

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/login')
      return
    }
    setUser(currentUser)
    loadUsers()
  }, [navigate])

  const loadUsers = async () => {
    try {
      const usersData = await adminAPI.getUsers()
      setUsers(usersData)
    } catch (error) {
      console.error('Failed to load users:', error)
      if (error.message.includes('401') || error.message.includes('token')) {
        navigate('/login')
      }
    }
  }

  const generateTemporaryPassword = () => {
    return Math.random().toString(36).slice(-8).toUpperCase()
  }

  const handleAddUser = async (e) => {
    e.preventDefault()

    if (!newUser.username || !newUser.password || !newUser.name) {
      alert('Please fill in all fields')
      return
    }

    try {
      const response = await adminAPI.createUser({
        username: newUser.username,
        password: newUser.password,
        name: newUser.name,
        role: newUser.role || 'salesman'
      })

      if (response.success) {
        alert(`User created successfully!\nUsername: ${response.data.username}\nTemporary Password: ${response.data.temporaryPassword}`)
        setNewUser({
          username: '',
          password: '',
          name: '',
          role: 'salesman'
        })
        setShowAddUser(false)
        loadUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to create user')
    }
  }

  const handleAddAdmin = async (e) => {
    e.preventDefault()

    if (!newAdmin.username || !newAdmin.password || !newAdmin.name) {
      alert('Please fill in all fields')
      return
    }

    try {
      const response = await adminAPI.createUser({
        username: newAdmin.username,
        password: newAdmin.password,
        name: newAdmin.name,
        role: 'admin'
      })

      if (response.success) {
        alert(`Admin created successfully!\nUsername: ${response.data.username}\nPassword: ${newAdmin.password}`)
        setNewAdmin({
          username: '',
          password: '',
          name: ''
        })
        setShowAddAdmin(false)
        loadUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to create admin')
    }
  }

  const handleResetPassword = async (userId) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    if (!window.confirm(`Reset password for ${user.username}?`)) return

    try {
      const response = await adminAPI.resetPassword(userId)
      if (response.success) {
        alert(`Password reset successfully!\nNew temporary password: ${response.data.temporaryPassword}`)
        loadUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to reset password')
    }
  }

  const handleToggleDisable = async (userId) => {
    const user = users.find(u => u.id === userId)
    if (!user) return

    const action = user.disabled ? 'enable' : 'disable'
    if (!window.confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} user ${user.username}?`)) return

    try {
      const response = await adminAPI.toggleDisableUser(userId)
      if (response.success) {
        loadUsers()
      }
    } catch (error) {
      alert(error.message || 'Failed to update user status')
    }
  }

  const handleLogout = () => {
    authAPI.logout()
    navigate('/login')
  }

  const salesmanUsers = users.filter(u => u.role === 'salesman')
  const adminUsers = users.filter(u => u.role === 'admin')

  return (
    <div className="admin-page manage-users-page">
      <header className="admin-header">
        <div className="header-content">
          <div className="header-left">
            <div className="mahindra-logo">
              <img src="/mahindra-logo.png" alt="Mahindra Tractors" />
            </div>
            <div className="welcome-section">
              <h1 className="welcome-title">Manage Users</h1>
              <p className="welcome-subtitle">{user?.name || 'Administrator'}</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="back-btn" onClick={() => navigate('/admin')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Back
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Logout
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
          <div className="admin-content">
          <section className="users-section">
            <div className="section-header">
              <h2 className="section-title">Salesman Users</h2>
              <button className="add-btn" onClick={() => setShowAddUser(true)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Add Salesman
              </button>
            </div>

            <div className="users-table">
              <div className="table-header">
                <div className="table-cell">Name</div>
                <div className="table-cell">Username</div>
                <div className="table-cell">Status</div>
                <div className="table-cell">Actions</div>
              </div>
              {salesmanUsers.length === 0 ? (
                <div className="empty-state">No salesman users found</div>
              ) : (
                salesmanUsers.map(user => (
                  <div key={user.username} className="table-row">
                    <div className="table-cell">{user.name || user.username}</div>
                    <div className="table-cell">{user.username}</div>
                    <div className="table-cell">
                      <span className={`status-badge ${user.disabled ? 'disabled' : 'active'}`}>
                        {user.disabled ? 'Disabled' : 'Active'}
                      </span>
                    </div>
                    <div className="table-cell actions-cell">
                      <button
                        className="action-btn reset-btn"
                        onClick={() => handleResetPassword(user.id)}
                        title="Reset Password"
                      >
                        Reset Password
                      </button>
                      <button
                        className={`action-btn ${user.disabled ? 'enable-btn' : 'disable-btn'}`}
                        onClick={() => handleToggleDisable(user.id)}
                        title={user.disabled ? 'Enable User' : 'Disable User'}
                      >
                        {user.disabled ? 'Enable' : 'Disable'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="users-section">
            <div className="section-header">
              <h2 className="section-title">Admin Users</h2>
              <button className="add-btn" onClick={() => setShowAddAdmin(true)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Add Admin
              </button>
            </div>

            <div className="users-table">
              <div className="table-header">
                <div className="table-cell">Name</div>
                <div className="table-cell">Username</div>
                <div className="table-cell">Status</div>
                <div className="table-cell">Actions</div>
              </div>
              {adminUsers.map(user => (
                <div key={user.username} className="table-row">
                  <div className="table-cell">{user.name || user.username}</div>
                  <div className="table-cell">{user.username}</div>
                  <div className="table-cell">
                    <span className={`status-badge ${user.disabled ? 'disabled' : 'active'}`}>
                      {user.disabled ? 'Disabled' : 'Active'}
                    </span>
                  </div>
                  <div className="table-cell actions-cell">
                    <button
                      className="action-btn reset-btn"
                      onClick={() => handleResetPassword(user.id)}
                      title="Reset Password"
                    >
                      Reset Password
                    </button>
                    {user.username !== 'admin' && (
                      <button
                        className={`action-btn ${user.disabled ? 'enable-btn' : 'disable-btn'}`}
                        onClick={() => handleToggleDisable(user.id)}
                        title={user.disabled ? 'Enable User' : 'Disable User'}
                      >
                        {user.disabled ? 'Enable' : 'Disable'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        </div>
      </main>

      {showAddUser && (
        <div className="modal-overlay" onClick={() => setShowAddUser(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Salesman User</h2>
              <button className="close-btn" onClick={() => setShowAddUser(false)}>×</button>
            </div>
            <form onSubmit={handleAddUser} className="modal-form">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Username / Mobile Number *</label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Temporary Password *</label>
                <div className="password-input-group">
                  <input
                    type="text"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="generate-btn"
                    onClick={() => setNewUser({ ...newUser, password: generateTemporaryPassword() })}
                  >
                    Generate
                  </button>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddUser(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddAdmin && (
        <div className="modal-overlay" onClick={() => setShowAddAdmin(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Admin User</h2>
              <button className="close-btn" onClick={() => setShowAddAdmin(false)}>×</button>
            </div>
            <form onSubmit={handleAddAdmin} className="modal-form">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  value={newAdmin.username}
                  onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <div className="password-input-group">
                  <input
                    type="text"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="generate-btn"
                    onClick={() => setNewAdmin({ ...newAdmin, password: generateTemporaryPassword() })}
                  >
                    Generate
                  </button>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddAdmin(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Create Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageUsers

