import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard, Car, CalendarCheck, Users, CreditCard,
  FileText, RotateCcw, Wrench, BarChart2, Settings,
  LogOut, Bell, Search, Menu, X
} from 'lucide-react'

const NAV = [
  { to: '/app/dashboard',    icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/app/vehicles',     icon: Car,             label: 'Vehicles'    },
  { to: '/app/booking',      icon: CalendarCheck,   label: 'Booking'     },
  { to: '/app/customers',    icon: Users,           label: 'Customers'   },
  { to: '/app/payments',     icon: CreditCard,      label: 'Payments'    },
  { to: '/app/invoices',     icon: FileText,        label: 'Invoices'    },
  { to: '/app/returns',      icon: RotateCcw,       label: 'Returns'     },
  { to: '/app/maintenance',  icon: Wrench,          label: 'Maintenance' },
  { to: '/app/reports',      icon: BarChart2,       label: 'Reports'     },
]

export default function DashboardLayout({ onLogout }) {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    if (onLogout) onLogout()
    navigate('/signin')
  }

  const Sidebar = ({ mobile = false }) => (
    <aside className={`
      flex flex-col h-full bg-bg-secondary border-r border-border
      ${mobile ? 'w-64' : (collapsed ? 'w-16' : 'w-56')}
      transition-all duration-200
    `}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-accent-purple flex items-center justify-center flex-shrink-0">
          <Car className="w-4 h-4 text-white" />
        </div>
        {(!collapsed || mobile) && (
          <span className="text-lg font-bold text-text-primary tracking-tight">VRM</span>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''} ${collapsed && !mobile ? 'justify-center px-0' : ''}`
            }
            title={collapsed && !mobile ? label : undefined}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {(!collapsed || mobile) && <span className="text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-4 border-t border-border space-y-0.5">
        <NavLink to="/app/settings"
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${collapsed && !mobile ? 'justify-center px-0' : ''}`}
          title={collapsed && !mobile ? 'Settings' : undefined}
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          {(!collapsed || mobile) && <span className="text-sm">Settings</span>}
        </NavLink>
        <button
          onClick={handleLogout}
          className={`nav-item w-full ${collapsed && !mobile ? 'justify-center px-0' : ''}`}
          title={collapsed && !mobile ? 'Log out' : undefined}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {(!collapsed || mobile) && <span className="text-sm">Log out</span>}
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-bg-primary overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 animate-fade-in">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center gap-4 px-6 py-4 border-b border-border bg-bg-secondary">
          {/* Mobile menu toggle */}
          <button className="lg:hidden text-text-secondary hover:text-text-primary transition-colors"
            onClick={() => setMobileOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop collapse toggle */}
          <button className="hidden lg:flex text-text-secondary hover:text-text-primary transition-colors"
            onClick={() => setCollapsed(c => !c)}>
            {collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search or type..."
              className="w-full bg-bg-card border border-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-text-primary placeholder-text-muted outline-none focus:border-accent-purple transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Notifications */}
            <button className="relative w-9 h-9 rounded-xl bg-bg-card border border-border flex items-center justify-center text-text-secondary hover:text-text-primary hover:border-accent-purple transition-all">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-purple ring-2 ring-bg-secondary" />
            </button>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-white text-sm font-bold cursor-pointer">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
