import { useState } from 'react'
import { BarChart2, TrendingUp, Users, Car, Wrench, Download, RefreshCw } from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid
} from 'recharts'
import { generateReport } from '../api'
import { Spinner, Empty } from '../components/StateUI'

const REPORT_TYPES = [
  { key: 'rental',      label: 'Rental',      icon: Car,        color: '#7c3aed' },
  { key: 'payment',     label: 'Payment',     icon: TrendingUp, color: '#14b8a6' },
  { key: 'vehicle',     label: 'Vehicle',     icon: Car,        color: '#3b82f6' },
  { key: 'customer',    label: 'Customer',    icon: Users,      color: '#f97316' },
  { key: 'maintenance', label: 'Maintenance', icon: Wrench,     color: '#f59e0b' },
]

const COLORS = ['#7c3aed', '#14b8a6', '#3b82f6', '#f97316', '#f59e0b', '#ec4899']

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-border rounded-xl px-3 py-2 text-xs space-y-1">
      <p className="text-text-muted">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: {typeof p.value === 'number' && p.value > 1000 ? `Rs.${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  )
}

function RentalReport({ data }) {
  const chartData = data.slice(0, 20).map(r => ({ name: r.booking_id?.slice(-5), days: r.rental_days, amt: r.base_rent }))
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {[
          ['Total Bookings', data.length,                                                         '#7c3aed'],
          ['Total Days',     data.reduce((a, r) => a + (r.rental_days || 0), 0),                 '#3b82f6'],
          ['Total Revenue',  `Rs.${data.reduce((a, r) => a + (r.base_rent || 0), 0).toLocaleString()}`, '#14b8a6'],
        ].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="text-text-muted text-xs mb-1">{l}</p><p className="text-xl font-bold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>
      <div className="card p-5">
        <h4 className="text-sm font-semibold text-text-primary mb-4">Revenue per Booking</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a40" vertical={false}/>
            <XAxis dataKey="name" tick={{ fill: '#5a5a72', fontSize: 10 }} axisLine={false} tickLine={false}/>
            <YAxis hide/>
            <Tooltip content={<Tip/>} cursor={{ fill: '#7c3aed11' }}/>
            <Bar dataKey="amt" name="Revenue" fill="#7c3aed" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function PaymentReport({ data }) {
  const modeMap = {}
  data.forEach(p => { modeMap[p.payment_mode] = (modeMap[p.payment_mode] || 0) + (p.amount || 0) })
  const pieData = Object.entries(modeMap).map(([name, value]) => ({ name, value }))
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {[
          ['Total Payments', data.length,                                                           '#7c3aed'],
          ['Total Amount',   `Rs.${data.reduce((a, p) => a + (p.amount || 0), 0).toLocaleString()}`, '#14b8a6'],
        ].map(([l, v, c]) => (
          <div key={l} className="card p-4"><p className="text-text-muted text-xs mb-1">{l}</p><p className="text-xl font-bold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>
      <div className="card p-5">
        <h4 className="text-sm font-semibold text-text-primary mb-4">Revenue by Payment Mode</h4>
        <div className="flex items-center justify-center gap-8 flex-wrap">
          <ResponsiveContainer width={200} height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<Tip/>}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 text-sm">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }}/>
                <span className="text-text-secondary">{d.name}</span>
                <span className="text-text-primary font-medium ml-auto pl-4">Rs.{d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function GenericReport({ data }) {
  if (!data?.length) return <Empty message="No data available for this report."/>
  const keys = Object.keys(data[0]).slice(0, 6)
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {keys.map(k => (
              <th key={k} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">
                {k.replace(/_/g, ' ')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
              {keys.map(k => (
                <td key={k} className="px-4 py-3 text-text-secondary text-xs">{String(row[k] ?? '—')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Reports() {
  const [active, setActive]   = useState('rental')
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const load = async (type) => {
    setActive(type)
    setData(null)
    setLoading(true)
    setError(null)
    try { setData(await generateReport(type)) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const exportCSV = () => {
    if (!data?.length) return
    const keys = Object.keys(data[0])
    const csv  = [keys.join(','), ...data.map(r => keys.map(k => `"${r[k] ?? ''}"`).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `${active}_report.csv`
    a.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-text-primary">Reports</h1>
        {data?.length > 0 && (
          <button onClick={exportCSV} className="btn-ghost border border-border flex items-center gap-2 text-sm">
            <Download className="w-4 h-4"/> Export CSV
          </button>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        {REPORT_TYPES.map(({ key, label, icon: Icon, color }) => (
          <button key={key} onClick={() => load(key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all
              ${active === key
                ? 'text-white border-transparent'
                : 'border-border text-text-muted hover:border-border-light hover:text-text-secondary'}`}
            style={active === key ? { background: color, borderColor: color } : {}}>
            <Icon className="w-4 h-4"/>
            {label}
          </button>
        ))}
      </div>

      {!data && !loading && !error && (
        <div className="card p-12 flex flex-col items-center justify-center gap-4 text-center">
          <BarChart2 className="w-12 h-12 text-text-muted opacity-40"/>
          <p className="text-text-muted text-sm">Select a report type above to generate data.</p>
        </div>
      )}

      {loading && <Spinner />}

      {error && (
        <div className="card p-6 text-center space-y-3">
          <p className="text-red-400 text-sm">{error}</p>
          <button onClick={() => load(active)} className="btn-primary flex items-center gap-2 mx-auto">
            <RefreshCw className="w-4 h-4"/> Retry
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          {active === 'rental'  && <RentalReport  data={data} />}
          {active === 'payment' && <PaymentReport data={data} />}
          {!['rental','payment'].includes(active) && <GenericReport data={data}/>}
        </>
      )}
    </div>
  )
}
