import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'

const isAuthed = () => localStorage.getItem('vrm_authed') === 'true'
import Landing from './pages/Landing'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import DashboardLayout from './components/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'
import Vehicles from './pages/Vehicles'
import Customers from './pages/Customers'
import Payments from './pages/Payments'
import Invoices from './pages/Invoices'
import Returns from './pages/Returns'
import Maintenance from './pages/Maintenance'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

export default function App() {
  const [authed, setAuthed] = useState(isAuthed)

  const handleAuth = () => {
    localStorage.setItem('vrm_authed', 'true')
    setAuthed(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('vrm_authed')
    setAuthed(false)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn onAuth={handleAuth} />} />
        <Route path="/signup" element={<SignUp onAuth={handleAuth} />} />
        <Route
          path="/app"
          element={authed ? <DashboardLayout onLogout={handleLogout} /> : <Navigate to="/signin" replace />}
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="booking" element={<Booking />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="customers" element={<Customers />} />
          <Route path="payments" element={<Payments />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="returns" element={<Returns />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
