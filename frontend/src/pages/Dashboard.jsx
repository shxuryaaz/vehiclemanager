import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useApi } from '../hooks/useApi'
import { getDashboard } from '../api'
import { Spinner, ErrorBox } from '../components/StateUI'
import { Car, Users, CalendarCheck, TrendingUp, Wrench, CheckCircle2 } from 'lucide-react'

const milesData = [
  { time: '1 PM', v: 95 }, { time: '2 PM', v: 140 }, { time: '3 PM', v: 256 },
  { time: '4 PM', v: 190 }, { time: '5 PM', v: 160 }, { time: '6 PM', v: 210 }, { time: '7 PM', v: 180 },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-border rounded-xl px-3 py-2 text-xs">
      <p className="text-text-muted mb-1">{label}</p>
      <p className="text-accent-purple font-semibold">{payload[0].value}</p>
    </div>
  )
}

const statusBadge = {
  Confirmed:  'text-teal-400 bg-teal-400/10',
  Cancelled:  'text-red-400 bg-red-400/10',
  Completed:  'text-blue-400 bg-blue-400/10',
}

export default function Dashboard() {
  const { data, loading, error, refetch } = useApi(getDashboard)

  if (loading) return <Spinner />
  if (error)   return <ErrorBox message={error} onRetry={refetch} />

  const stats = data.booking_stats || {}

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
        <span className="text-text-muted text-sm">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users,        label: 'Customers',         value: data.total_customers,    color: '#7c3aed' },
          { icon: Car,          label: 'Vehicles',           value: data.total_vehicles,     color: '#3b82f6' },
          { icon: CalendarCheck,label: 'Active Bookings',   value: stats.active ?? 0,        color: '#14b8a6' },
          { icon: TrendingUp,   label: 'Revenue (Rs.)',     value: `${(data.total_revenue / 1000).toFixed(1)}k`, color: '#f97316' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                 style={{ background: `${color}20` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <div>
              <p className="text-text-muted text-xs">{label}</p>
              <p className="text-2xl font-bold text-text-primary">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Booking stats row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          ['Total Bookings', stats.total ?? 0,     '#7c3aed'],
          ['Completed',      stats.completed ?? 0, '#14b8a6'],
          ['Cancelled',      stats.cancelled ?? 0, '#f97316'],
        ].map(([label, val, color]) => (
          <div key={label} className="card p-4">
            <p className="text-text-muted text-xs mb-1">{label}</p>
            <p className="text-3xl font-bold" style={{ color }}>{val}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text-primary">Booking Activity</h3>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={milesData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a40" vertical={false}/>
              <XAxis dataKey="time" tick={{ fill: '#5a5a72', fontSize: 11 }} axisLine={false} tickLine={false}/>
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#7c3aed11' }}/>
              <Bar dataKey="v" fill="#7c3aed" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-text-primary mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={milesData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a40" vertical={false}/>
              <XAxis dataKey="time" tick={{ fill: '#5a5a72', fontSize: 11 }} axisLine={false} tickLine={false}/>
              <YAxis hide />
              <Tooltip content={<CustomTooltip />}/>
              <Area type="monotone" dataKey="v" stroke="#f97316" strokeWidth={2} fill="url(#revGrad)" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="card p-5">
        <h3 className="font-semibold text-text-primary mb-4">Recent Bookings</h3>
        {data.recent_bookings?.length === 0
          ? <p className="text-text-muted text-sm">No bookings yet.</p>
          : (
            <div className="space-y-2">
              {(data.recent_bookings || []).map(b => (
                <div key={b.booking_id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-bg-hover transition-all">
                  <div className="w-9 h-9 rounded-xl bg-accent-purpleDim flex items-center justify-center flex-shrink-0">
                    <CalendarCheck className="w-4 h-4 text-accent-purple"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium">{b.booking_id}</p>
                    <p className="text-text-muted text-xs">{b.booking_date} → {b.return_date}</p>
                  </div>
                  <span className={`badge text-xs ${statusBadge[b.booking_status] || 'text-text-muted bg-bg-hover'}`}>
                    {b.booking_status}
                  </span>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  )
}
