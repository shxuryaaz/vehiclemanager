import { useState } from 'react'
import { RotateCcw, CheckCircle2, AlertCircle, Plus } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getBookings, processReturn } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

function ReturnModal({ booking, onClose, onSuccess }) {
  const [form, setForm] = useState({ damage_charge: 0, late_penalty: 0 })
  const [saving, setSaving] = useState(false)

  const handle = async () => {
    setSaving(true)
    try {
      await processReturn({ booking_id: booking.booking_id, ...form })
      onSuccess()
      onClose()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const total = Number(form.damage_charge) + Number(form.late_penalty)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 animate-fade-up">
        <h3 className="text-lg font-bold text-text-primary">Process Return</h3>
        <div className="bg-bg-hover rounded-xl p-3 text-sm space-y-1">
          <p className="text-text-muted text-xs">Booking</p>
          <p className="text-text-primary font-medium">{booking.booking_id}</p>
          <p className="text-text-secondary text-xs">{booking.booking_date} &rarr; {booking.return_date}</p>
        </div>
        {[['Damage Charge (Rs.)', 'damage_charge'], ['Late Penalty (Rs.)', 'late_penalty']].map(([l, k]) => (
          <div key={k}>
            <label className="text-xs text-text-muted mb-1 block">{l}</label>
            <input type="number" min="0" className="input-dark text-sm" value={form[k]}
              onChange={e => setForm(p => ({...p, [k]: e.target.value}))}/>
          </div>
        ))}
        {total > 0 && (
          <div className="flex justify-between text-sm border-t border-border pt-2">
            <span className="text-text-muted">Extra charges</span>
            <span className="text-orange-400 font-semibold">Rs.{Number(total).toLocaleString()}</span>
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-ghost border border-border">Cancel</button>
          <button onClick={handle} disabled={saving} className="flex-1 btn-primary">
            {saving ? 'Processing...' : 'Confirm Return'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Returns() {
  const { data: bookings = [], loading, error, refetch } = useApi(getBookings)
  const [returning, setReturning] = useState(null)

  if (loading) return <Spinner />
  if (error)   return <ErrorBox message={error} onRetry={refetch} />

  const active    = bookings.filter(b => b.booking_status === 'Confirmed')
  const completed = bookings.filter(b => b.booking_status === 'Returned')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Vehicle Returns</h1>
        <div className="flex items-center gap-3">
          <div className="card px-4 py-2 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"/>
            <span className="text-text-secondary text-sm">{active.length} pending</span>
          </div>
          <div className="card px-4 py-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400"/>
            <span className="text-text-secondary text-sm">{completed.length} completed</span>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-accent-purple"/>
          <h3 className="font-semibold text-text-primary">Active Rentals — Pending Return</h3>
        </div>
        {active.length === 0
          ? <div className="p-8 text-center text-text-muted text-sm">No active rentals pending return.</div>
          : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Booking ID','Customer','Vehicle','Start Date','Due Date','Action'].map(h => (
                    <th key={h} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {active.map(b => {
                  const overdue = b.return_date && new Date(b.return_date) < new Date()
                  return (
                    <tr key={b.booking_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                      <td className="px-4 py-3 font-mono text-text-secondary text-xs">{b.booking_id}</td>
                      <td className="px-4 py-3 text-text-primary">{b.customer_id}</td>
                      <td className="px-4 py-3 text-text-secondary">{b.vehicle_id}</td>
                      <td className="px-4 py-3 text-text-secondary text-xs">{b.booking_date}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1.5 text-xs ${overdue ? 'text-red-400' : 'text-text-secondary'}`}>
                          {overdue && <AlertCircle className="w-3.5 h-3.5"/>}
                          {b.return_date}{overdue && ' (overdue)'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => setReturning(b)}
                          className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1.5">
                          <RotateCcw className="w-3 h-3"/> Return
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )
        }
      </div>

      {completed.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400"/>
            <h3 className="font-semibold text-text-primary">Return History</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Booking ID','Customer','Vehicle','Status'].map(h => (
                  <th key={h} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {completed.map(b => (
                <tr key={b.booking_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                  <td className="px-4 py-3 font-mono text-text-secondary text-xs">{b.booking_id}</td>
                  <td className="px-4 py-3 text-text-primary">{b.customer_id}</td>
                  <td className="px-4 py-3 text-text-secondary">{b.vehicle_id}</td>
                  <td className="px-4 py-3">
                    <span className="badge text-teal-400 bg-teal-400/10 text-xs">Returned</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {returning && (
        <ReturnModal booking={returning} onClose={() => setReturning(null)} onSuccess={refetch}/>
      )}
    </div>
  )
}
