import { useState } from 'react'
import { CreditCard, CheckCircle2, Clock, RefreshCw, TrendingUp, Plus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'
import { useApi } from '../hooks/useApi'
import { getPayments, getBookings, processPayment, refundPayment } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

const statusStyle = { Completed: 'text-teal-400 bg-teal-400/10', Refunded: 'text-orange-400 bg-orange-400/10', Pending: 'text-yellow-400 bg-yellow-400/10' }
const modeColor   = { UPI: '#7c3aed', Card: '#3b82f6', NetBanking: '#14b8a6', Cash: '#f97316' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-card border border-border rounded-xl px-3 py-2 text-xs">
      <p className="text-text-muted mb-1">{label}</p>
      <p className="text-accent-purple font-semibold">Rs.{payload[0].value.toLocaleString()}</p>
    </div>
  )
}

function PayModal({ bookings, onClose, onSuccess }) {
  const [form, setForm] = useState({ booking_id: '', payment_mode: 'UPI' })
  const [saving, setSaving] = useState(false)
  const unpaid = bookings.filter(b => b.booking_status === 'Confirmed')

  const handle = async () => {
    setSaving(true)
    try { await processPayment(form); onSuccess(); onClose() }
    catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 animate-fade-up">
        <h3 className="text-lg font-bold text-text-primary">Process Payment</h3>
        <div>
          <label className="text-xs text-text-muted mb-1 block">Booking</label>
          <select className="input-dark text-sm" value={form.booking_id} onChange={e => setForm(p => ({...p, booking_id: e.target.value}))}>
            <option value="">-- Select booking --</option>
            {unpaid.map(b => <option key={b.booking_id} value={b.booking_id}>{b.booking_id}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-text-muted mb-1 block">Payment Mode</label>
          <select className="input-dark text-sm" value={form.payment_mode} onChange={e => setForm(p => ({...p, payment_mode: e.target.value}))}>
            {['UPI', 'Card', 'Cash', 'NetBanking'].map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-ghost border border-border">Cancel</button>
          <button onClick={handle} disabled={saving || !form.booking_id} className="flex-1 btn-primary">
            {saving ? 'Processing...' : 'Pay'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Payments() {
  const { data: payments = [], loading: pLoading, error: pError, refetch } = useApi(getPayments)
  const { data: bookings = [], loading: bLoading } = useApi(getBookings)
  const [showPay, setShowPay] = useState(false)

  if (pLoading || bLoading) return <Spinner />
  if (pError) return <ErrorBox message={pError} onRetry={refetch} />

  const completed = payments.filter(p => p.status === 'Completed')
  const totalRev  = completed.reduce((a, p) => a + p.amount, 0)
  const pending   = payments.filter(p => p.status === 'Pending').reduce((a, p) => a + p.amount, 0)

  const revenueData = (() => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const map = {}
    payments.forEach(p => {
      const m = months[new Date(p.payment_date).getMonth()] || 'Unknown'
      map[m] = (map[m] || 0) + (p.status === 'Completed' ? p.amount : 0)
    })
    return months.filter(m => map[m]).map(m => ({ month: m, v: map[m] }))
  })()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Payments</h1>
        <button onClick={() => setShowPay(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4"/> Process Payment
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [CreditCard,    'Total Revenue',  `Rs.${totalRev.toLocaleString()}`,             '#7c3aed'],
          [Clock,         'Pending',         `Rs.${pending.toLocaleString()}`,              '#f59e0b'],
          [CheckCircle2,  'Completed',       completed.length,                              '#14b8a6'],
          [RefreshCw,     'Refunded',        payments.filter(p => p.status === 'Refunded').length, '#f97316'],
        ].map(([Icon, label, val, color]) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}20` }}>
              <Icon className="w-5 h-5" style={{ color }}/>
            </div>
            <div>
              <p className="text-text-muted text-xs">{label}</p>
              <p className="text-text-primary font-bold text-sm">{val}</p>
            </div>
          </div>
        ))}
      </div>

      {revenueData.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-text-primary flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-accent-purple"/> Monthly Revenue
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={revenueData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a40" vertical={false}/>
              <XAxis dataKey="month" tick={{ fill: '#5a5a72', fontSize: 11 }} axisLine={false} tickLine={false}/>
              <YAxis hide/>
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#7c3aed11' }}/>
              <Bar dataKey="v" fill="#7c3aed" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {payments.length === 0
        ? <Empty message="No payments processed yet." />
        : (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-text-primary">Transaction History</h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Payment ID','Booking','Amount','Mode','Date','Status'].map(h => (
                    <th key={h} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.payment_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                    <td className="px-4 py-3 font-mono text-text-secondary text-xs">{p.payment_id}</td>
                    <td className="px-4 py-3 text-text-secondary">{p.booking_id}</td>
                    <td className="px-4 py-3 text-text-primary font-semibold">Rs.{p.amount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-text-secondary">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: modeColor[p.payment_mode] || '#7c3aed' }}/>
                        {p.payment_mode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-text-secondary text-xs">{p.payment_date}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${statusStyle[p.status] || ''}`}>{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }

      {showPay && <PayModal bookings={bookings} onClose={() => setShowPay(false)} onSuccess={refetch}/>}
    </div>
  )
}
