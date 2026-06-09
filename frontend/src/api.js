// In dev: VITE_API_URL is unset → uses Vite proxy → http://localhost:5000
// In prod (Vercel): set VITE_API_URL=https://your-app.onrender.com
const BASE = (import.meta.env.VITE_API_URL || "") + "/api"

async function request(method, path, body) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  }
  if (body) opts.body = JSON.stringify(body)

  const res = await fetch(`${BASE}${path}`, opts)
  const json = await res.json()
  if (!json.ok) throw new Error(json.msg || "Request failed")
  return json.data
}

const get  = (path)        => request("GET",    path)
const post = (path, body)  => request("POST",   path, body)
const put  = (path, body)  => request("PUT",    path, body)
const del  = (path)        => request("DELETE", path)

// Auth
export const login = (username, password) => post("/auth/login", { username, password })

// Dashboard
export const getDashboard = () => get("/dashboard")

// Customers
export const getCustomers     = ()           => get("/customers")
export const getCustomer      = (id)         => get(`/customers/${id}`)
export const registerCustomer = (data)       => post("/customers", data)
export const updateCustomer   = (id, data)   => put(`/customers/${id}`, data)

// Vehicles
export const getVehicles          = ()     => get("/vehicles")
export const getAvailableVehicles = ()     => get("/vehicles/available")
export const getVehicle           = (id)  => get(`/vehicles/${id}`)
export const addVehicle           = (data) => post("/vehicles", data)
export const updateVehicle        = (id, data) => put(`/vehicles/${id}`, data)

// Bookings
export const getBookings    = ()         => get("/bookings")
export const createBooking  = (data)     => post("/bookings", data)
export const modifyBooking  = (id, data) => put(`/bookings/${id}`, data)
export const cancelBooking  = (id)       => del(`/bookings/${id}`)

// Payments
export const getPayments      = ()           => get("/payments")
export const processPayment   = (data)       => post("/payments", data)
export const refundPayment    = (id, amount) => post(`/payments/${id}/refund`, { amount })

// Invoices
export const getInvoices      = ()      => get("/invoices")
export const generateInvoice  = (data)  => post("/invoices", data)
export const getFullInvoice   = (id)    => get(`/invoices/${id}/full`)

// Returns
export const processReturn = (data) => post("/returns", data)

// Maintenance
export const getMaintenance       = ()       => get("/maintenance")
export const scheduleMaintenance  = (data)   => post("/maintenance", data)
export const completeMaintenance  = (id)     => put(`/maintenance/${id}/complete`)

// Reports
export const generateReport = (type) => get(`/reports/${type}`)
