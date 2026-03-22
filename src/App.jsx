import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AddExistingOwner from './pages/AddExistingOwner'
import NewEnquiry from './pages/NewEnquiry'
import Admin from './pages/Admin'
import ManageUsers from './pages/ManageUsers'
import CustomersList from './pages/CustomersList'
import CustomerDetail from './pages/CustomerDetail'
import EnquiriesList from './pages/EnquiriesList'
import EnquiryDetail from './pages/EnquiryDetail'
import MapView from './pages/MapView'
import AdminCustomerReports from './pages/AdminCustomerReports'
import AdminEnquiryReports from './pages/AdminEnquiryReports'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-existing-owner" element={<AddExistingOwner />} />
        <Route path="/new-enquiry" element={<NewEnquiry />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/manage-users" element={<ManageUsers />} />
        <Route path="/admin/reports/customers" element={<AdminCustomerReports />} />
        <Route path="/admin/reports/enquiries" element={<AdminEnquiryReports />} />
        <Route path="/customers" element={<CustomersList />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/enquiries" element={<EnquiriesList />} />
        <Route path="/enquiries/:id" element={<EnquiryDetail />} />
        <Route path="/map" element={<MapView />} />
      </Routes>
    </Router>
  )
}

export default App
