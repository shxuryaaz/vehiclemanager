import { useState } from 'react'
import { Heart, Users, RefreshCw, SlidersHorizontal } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getVehicles, getCustomers, createBooking, cancelBooking } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

const typeColor = { Car: '#7c3aed', Bike: '#f97316', Bus: '#3b82f6' }
const statusStyle = { Available: 'text-teal-400 bg-teal-400/10', Rented: 'text-yellow-400 bg-yellow-400/10', Maintenance: 'text-red-400 bg-red-400/10' }

function VehicleCard({ v, liked, onLike, onBook }) {
  const color = typeColor[v.type] || '#7c3aed'
  return (
    <div className="card p-4 flex flex-col gap-3 hover:border-border-light transition-all">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-primary font-semibold">{v.brand} {v.model}</p>
          <p className="text-text-muted text-xs">{v.type} &nbsp;|&nbsp; {v.vehicle_number}</p>
        </div>
        <button onClick={() => onLike(v.vehicle_id)} className="transition-transform hover:scale-110">
          <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : 'text-text-muted'}`}/>
        </button>
      </div>
      <div className="h-24 flex items-center justify-center rounded-xl bg-bg-hover/50">
        <svg viewBox="0 0 200 70" className="w-48 h-20" fill="none">
          <path d="M12 45 Q16 28 48 23 L80 18 Q108 14 128 19 L165 27 Q180 31 182 40 L184 46 Q184 52 175 52 L22 52 Q12 52 12 46 Z" fill={color} opacity="0.85"/>
          <path d="M52 23 Q62 10 82 8 L120 8 Q140 8 150 19" fill={color} opacity="0.95"/>
          <path d="M56 22 Q64 11 82 9 L118 9 Q136 9 145 20 L120 22 Z" fill="#1a1a2e" opacity="0.7"/>
          <circle cx="148" cy="52" r="11" fill="#13131f"/><circle cx="148" cy="52" r="6" fill="#2a2a40"/><circle cx="148" cy="52" r="2.5" fill={color}/>
          <circle cx="52" cy="52" r="11" fill="#13131f"/><circle cx="52" cy="52" r="6" fill="#2a2a40"/><circle cx="52" cy="52" r="2.5" fill={color}/>
        </svg>
      </div>
      <div className="flex items-center justify-between text-text-muted text-xs">
        <span className="flex items-center gap-1"><Users className="w-3 h-3"/> {v.seating_capacity || v.engine_capacity || v.passenger_capacity || '—'}</span>
        <span className="flex items-center gap-1"><RefreshCw className="w-3 h-3"/> {v.fuel_type || 'Manual'}</span>
        <span className={`badge ${statusStyle[v.status]}`}>{v.status}</span>
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-text-primary font-bold">Rs.{v.rent_per_day}<span className="text-text-muted font-normal text-xs">/day</span></span>
        <button onClick={() => onBook(v)} disabled={v.status !== 'Available'}
          className="btn-primary py-1.5 px-4 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
          Book
        </button>
      </div>
    </div>
  )
}

function BookingModal({ vehicle, customers, onClose, onSuccess }) {
  const [form, setForm] = useState({ customer_id: '', booking_date: '', return_date: '' })
  const [saving, setSaving] = useState(false)

  const days = form.booking_date && form.return_date
    ? Math.max(Math.ceil((new Date(form.return_date) - new Date(form.booking_date)) / 86400000), 1) : 0
  const total = days * vehicle.rent_per_day

  const handleConfirm = async () => {
    if (!form.customer_id || !form.booking_date || !form.return_date) {
      alert('Please fill all fields')
      return
    }
    setSaving(true)
    try {
      await createBooking({ ...form, vehicle_id: vehicle.vehicle_id })
      onSuccess()
      onClose()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 space-y-4 animate-fade-up">
        <h3 className="text-lg font-bold text-text-primary">Book — {vehicle.brand} {vehicle.model}</h3>

        <div>
          <label className="text-xs text-text-muted mb-1 block">Select Customer</label>
          <select className="input-dark text-sm" value={form.customer_id} onChange={e => setForm(p => ({...p, customer_id: e.target.value}))}>
            <option value="">-- Select customer --</option>
            {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.name} ({c.customer_id})</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-text-muted mb-1 block">Start Date</label>
            <input type="date" className="input-dark text-sm" value={form.booking_date} onChange={e => setForm(p => ({...p, booking_date: e.target.value}))}/>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Return Date</label>
            <input type="date" className="input-dark text-sm" value={form.return_date} onChange={e => setForm(p => ({...p, return_date: e.target.value}))}/>
          </div>
        </div>

        {days > 0 && (
          <div className="bg-bg-card border border-border rounded-xl p-3 space-y-1 text-sm">
            <div className="flex justify-between text-text-secondary"><span>Duration</span><span>{days} days</span></div>
            <div className="flex justify-between text-text-secondary"><span>Rental</span><span>Rs.{total.toLocaleString()}</span></div>
            <div className="flex justify-between text-text-secondary"><span>GST (18%)</span><span>Rs.{Math.round(total * 0.18).toLocaleString()}</span></div>
            <div className="flex justify-between font-bold text-text-primary border-t border-border pt-1 mt-1">
              <span>Total</span><span>Rs.{Math.round(total * 1.18).toLocaleString()}</span>
            </div>
          </div>
        )}
        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 btn-ghost border border-border">Cancel</button>
          <button onClick={handleConfirm} disabled={saving} className="flex-1 btn-primary">
            {saving ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Booking() {
  const { data: vehicles = [], loading: vLoading, error: vError, refetch: refetchV } = useApi(getVehicles)
  const { data: customers = [], loading: cLoading } = useApi(getCustomers)
  const [liked,    setLiked]   = useState(new Set())
  const [filter,   setFilter]  = useState('All')
  const [booking,  setBooking] = useState(null)

  if (vLoading || cLoading) return <Spinner />
  if (vError) return <ErrorBox message={vError} onRetry={refetchV} />

  const types = ['All', ...new Set(vehicles.map(v => v.type))]
  const filtered = filter === 'All' ? vehicles : vehicles.filter(v => v.type === filter)

  const toggleLike = id => setLiked(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-text-primary">Booking</h1>
        <div className="flex items-center gap-2 flex-wrap">
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium border transition-all
                ${filter === t ? 'bg-accent-purple border-accent-purple text-white' : 'border-border text-text-muted hover:border-border-light hover:text-text-secondary'}`}>
              {t}
            </button>
          ))}
          <button className="w-9 h-9 rounded-xl bg-accent-purple flex items-center justify-center">
            <SlidersHorizontal className="w-4 h-4 text-white"/>
          </button>
        </div>
      </div>

      {filtered.length === 0
        ? <Empty message="No vehicles match this filter." />
        : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(v => (
              <VehicleCard key={v.vehicle_id} v={v} liked={liked.has(v.vehicle_id)} onLike={toggleLike} onBook={setBooking}/>
            ))}
          </div>
        )
      }

      {booking && (
        <BookingModal vehicle={booking} customers={customers} onClose={() => setBooking(null)} onSuccess={refetchV}/>
      )}
    </div>
  )
}
