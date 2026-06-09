import { useState } from 'react'
import {
  Heart, Users, RefreshCw, SlidersHorizontal,
  MapPin, Calendar, ChevronRight, ChevronLeft,
  CheckCircle2, Download, Loader2, X
} from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getVehicles, getCustomers, createBooking, processPayment, generateInvoice, getFullInvoice } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'
import { generateInvoicePDF } from '../utils/generateInvoicePDF'

const typeColor   = { Car: '#7c3aed', Bike: '#f97316', Bus: '#3b82f6' }
const statusStyle = {
  Available:   'text-teal-400 bg-teal-400/10',
  Rented:      'text-yellow-400 bg-yellow-400/10',
  Maintenance: 'text-red-400 bg-red-400/10',
}

const CITIES = [
  'Mumbai Airport','Andheri West','Bandra Kurla Complex','Dadar',
  'Pune Station','Hinjewadi IT Park','Koregaon Park','Shivajinagar',
  'Bengaluru Airport','Koramangala','Whitefield','Indiranagar',
  'Delhi Connaught Place','Gurgaon Cyber Hub','Noida Sector 62','Dwarka',
  'Chennai Central','OMR IT Corridor','T Nagar','Anna Nagar',
  'Hyderabad HITECH City','Jubilee Hills','Secunderabad',
  'Kolkata Park Street','Salt Lake Sector V','Howrah Station',
  'Ahmedabad Navrangpura','Surat Adajan','Vadodara',
  'Jaipur Malviya Nagar','Indore Vijay Nagar',
]

// ──────────────────────────────────────────────────
//  Vehicle grid card
// ──────────────────────────────────────────────────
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
        <button
          onClick={() => onBook(v)}
          disabled={v.status !== 'Available'}
          className="btn-primary py-1.5 px-4 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Book
        </button>
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────
//  Price calc helper
// ──────────────────────────────────────────────────
function calcPrice(ratePerDay, startDate, endDate) {
  if (!startDate || !endDate) return { days: 0, rental: 0, gst: 0, total: 0 }
  const days = Math.max(Math.ceil((new Date(endDate) - new Date(startDate)) / 86400000), 1)
  const rental = days * ratePerDay
  const gst    = Math.round(rental * 0.18)
  return { days, rental, gst, total: rental + gst }
}

// ──────────────────────────────────────────────────
//  Step indicator
// ──────────────────────────────────────────────────
function Steps({ step }) {
  const labels = ['Trip Details', 'Review', 'Payment', 'Confirmation']
  return (
    <div className="flex items-center gap-0 mb-8">
      {labels.map((l, i) => {
        const n = i + 1
        const done    = step > n
        const active  = step === n
        return (
          <div key={l} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${done   ? 'bg-teal-500 text-white'
                : active ? 'bg-accent-purple text-white ring-4 ring-accent-purple/20'
                         : 'bg-bg-hover text-text-muted border border-border'}`}>
                {done ? <CheckCircle2 className="w-4 h-4"/> : n}
              </div>
              <span className={`text-xs whitespace-nowrap ${active ? 'text-accent-purple font-medium' : 'text-text-muted'}`}>{l}</span>
            </div>
            {i < labels.length - 1 && (
              <div className={`flex-1 h-px mb-5 mx-2 transition-all ${step > n ? 'bg-teal-500' : 'bg-border'}`}/>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ──────────────────────────────────────────────────
//  Booking wizard modal
// ──────────────────────────────────────────────────
function BookingWizard({ vehicle, customers, onClose, onSuccess }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    customer_id: '',
    pickup_location: '',
    dropoff_location: '',
    sameLocation: false,
    booking_date: '',
    return_date: '',
  })
  const [payMode, setPayMode]       = useState('')
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')
  const [createdBooking, setCreated] = useState(null)
  const [createdInvoice, setInvoice] = useState(null)
  const [pdfData, setPdfData]       = useState(null)
  const [pdfLoading, setPdfLoading] = useState(false)

  const price = calcPrice(vehicle.rent_per_day, form.booking_date, form.return_date)
  const customer = customers.find(c => c.customer_id === form.customer_id)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const canStep1 = form.customer_id && form.pickup_location && form.booking_date && form.return_date && price.days > 0

  // ── Step 1 → Step 2 ──────────────────────────
  const goReview = () => {
    setError('')
    if (!canStep1) { setError('Please fill all required fields.'); return }
    setStep(2)
  }

  // ── Step 2 → Step 3: create booking ──────────
  const confirmBooking = async () => {
    setSaving(true); setError('')
    try {
      const b = await createBooking({
        customer_id:      form.customer_id,
        vehicle_id:       vehicle.vehicle_id,
        booking_date:     form.booking_date,
        return_date:      form.return_date,
        pickup_location:  form.pickup_location,
        dropoff_location: form.sameLocation ? form.pickup_location : form.dropoff_location,
      })
      setCreated(b)
      setStep(3)
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  // ── Step 3 → Step 4: payment + auto-invoice ──
  const pay = async () => {
    if (!payMode) { setError('Select a payment mode.'); return }
    setSaving(true); setError('')
    try {
      await processPayment({ booking_id: createdBooking.booking_id, payment_mode: payMode })
      const inv = await generateInvoice({ booking_id: createdBooking.booking_id, security_deposit: 2000 })
      setInvoice(inv)
      setStep(4)
      // pre-fetch PDF data
      setPdfLoading(true)
      try {
        const full = await getFullInvoice(inv.invoice_id)
        setPdfData(full)
      } catch (_) {}
      finally { setPdfLoading(false) }
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  const done = () => { onSuccess(); onClose() }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75" onClick={step < 4 ? undefined : done}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-lg p-7 animate-fade-up shadow-2xl overflow-y-auto max-h-[90vh]">

        {/* Close */}
        {step < 4 && (
          <button onClick={onClose} className="absolute top-4 right-4 text-text-muted hover:text-text-primary transition-colors">
            <X className="w-5 h-5"/>
          </button>
        )}

        {/* Vehicle mini-header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: typeColor[vehicle.type] + '22' }}>
            <span className="text-base">🚗</span>
          </div>
          <div>
            <p className="font-bold text-text-primary">{vehicle.brand} {vehicle.model}</p>
            <p className="text-text-muted text-xs">{vehicle.vehicle_number} · Rs.{vehicle.rent_per_day}/day</p>
          </div>
        </div>

        <Steps step={step}/>

        {/* ── Step 1: Trip Details ────────────────── */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted mb-1 block">Customer *</label>
              <select className="input-dark text-sm" value={form.customer_id} onChange={e => set('customer_id', e.target.value)}>
                <option value="">— Select customer —</option>
                {customers.map(c => <option key={c.customer_id} value={c.customer_id}>{c.name} ({c.customer_id})</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-text-muted mb-1 flex items-center gap-1"><MapPin className="w-3 h-3"/> Pickup Location *</label>
              <input list="cities" className="input-dark text-sm" placeholder="e.g. Mumbai Airport"
                value={form.pickup_location} onChange={e => set('pickup_location', e.target.value)}/>
              <datalist id="cities">{CITIES.map(c => <option key={c} value={c}/>)}</datalist>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-text-muted flex items-center gap-1"><MapPin className="w-3 h-3"/> Dropoff Location</label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-text-muted">
                  <input type="checkbox" className="accent-accent-purple w-3.5 h-3.5"
                    checked={form.sameLocation} onChange={e => set('sameLocation', e.target.checked)}/>
                  Same as pickup
                </label>
              </div>
              <input list="cities2" className="input-dark text-sm" placeholder="e.g. Andheri West"
                disabled={form.sameLocation}
                value={form.sameLocation ? form.pickup_location : form.dropoff_location}
                onChange={e => set('dropoff_location', e.target.value)}/>
              <datalist id="cities2">{CITIES.map(c => <option key={c} value={c}/>)}</datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-text-muted mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> Start Date *</label>
                <input type="date" className="input-dark text-sm" value={form.booking_date}
                  onChange={e => set('booking_date', e.target.value)}/>
              </div>
              <div>
                <label className="text-xs text-text-muted mb-1 flex items-center gap-1"><Calendar className="w-3 h-3"/> Return Date *</label>
                <input type="date" className="input-dark text-sm" value={form.return_date}
                  onChange={e => set('return_date', e.target.value)}/>
              </div>
            </div>

            {price.days > 0 && (
              <div className="bg-bg-card border border-border rounded-xl p-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-text-secondary"><span>Duration</span><span>{price.days} day{price.days !== 1 ? 's' : ''}</span></div>
                <div className="flex justify-between text-text-secondary"><span>Rental</span><span>Rs.{price.rental.toLocaleString()}</span></div>
                <div className="flex justify-between text-text-secondary"><span>GST (18%)</span><span>Rs.{price.gst.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold text-text-primary border-t border-border pt-1.5">
                  <span>Total</span><span className="text-accent-purple">Rs.{price.total.toLocaleString()}</span>
                </div>
              </div>
            )}

            {error && <p className="text-red-400 text-xs">{error}</p>}
            <button onClick={goReview} className="w-full btn-primary flex items-center justify-center gap-2">
              Continue <ChevronRight className="w-4 h-4"/>
            </button>
          </div>
        )}

        {/* ── Step 2: Review ──────────────────────── */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-bg-card border border-border rounded-xl p-4 space-y-3 text-sm">
              <p className="text-text-muted font-semibold text-xs uppercase tracking-wide">Customer</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {[['Name', customer?.name], ['License', customer?.driving_license_number], ['Mobile', customer?.mobile_number]].map(([l, v]) => (
                  <div key={l}><span className="text-text-muted">{l}: </span><span className="text-text-secondary">{v}</span></div>
                ))}
              </div>
            </div>

            <div className="bg-bg-card border border-border rounded-xl p-4 space-y-3 text-sm">
              <p className="text-text-muted font-semibold text-xs uppercase tracking-wide">Trip</p>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-accent-purple mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="text-text-secondary">{form.pickup_location}</p>
                  <p className="text-text-muted text-xs">→ {form.sameLocation ? form.pickup_location : (form.dropoff_location || 'Same as pickup')}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[['Start', form.booking_date], ['Return', form.return_date], ['Days', price.days]].map(([l, v]) => (
                  <div key={l} className="bg-bg-hover rounded-lg p-2">
                    <p className="text-text-muted">{l}</p>
                    <p className="text-text-secondary font-medium mt-0.5">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-bg-card border border-border rounded-xl p-4 space-y-1.5 text-sm">
              <p className="text-text-muted font-semibold text-xs uppercase tracking-wide mb-2">Charges</p>
              {[['Rental', price.rental], ['GST 18%', price.gst]].map(([l, v]) => (
                <div key={l} className="flex justify-between text-text-secondary"><span>{l}</span><span>Rs.{v.toLocaleString()}</span></div>
              ))}
              <div className="flex justify-between font-bold text-text-primary border-t border-border pt-1.5">
                <span>Total Due</span><span className="text-accent-purple">Rs.{price.total.toLocaleString()}</span>
              </div>
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 btn-ghost border border-border flex items-center justify-center gap-1">
                <ChevronLeft className="w-4 h-4"/> Back
              </button>
              <button onClick={confirmBooking} disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin"/> Confirming...</> : <>Confirm Booking <ChevronRight className="w-4 h-4"/></>}
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Payment ─────────────────────── */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="text-center">
              <p className="text-text-muted text-sm">Amount Due</p>
              <p className="text-3xl font-bold text-accent-purple mt-1">Rs.{price.total.toLocaleString()}</p>
              <p className="text-text-muted text-xs mt-1">{price.days} day{price.days !== 1 ? 's' : ''} · {vehicle.brand} {vehicle.model}</p>
            </div>

            <div>
              <p className="text-xs text-text-muted mb-3">Select payment method</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { mode: 'UPI',        icon: '📱', desc: 'Google Pay, PhonePe' },
                  { mode: 'Card',       icon: '💳', desc: 'Debit / Credit card' },
                  { mode: 'Cash',       icon: '💵', desc: 'Pay at counter' },
                  { mode: 'NetBanking', icon: '🏦', desc: 'Online banking' },
                ].map(({ mode, icon, desc }) => (
                  <button key={mode} onClick={() => setPayMode(mode)}
                    className={`rounded-xl border p-3 text-left transition-all
                      ${payMode === mode
                        ? 'border-accent-purple bg-accent-purple/10'
                        : 'border-border bg-bg-card hover:border-border-light'}`}>
                    <span className="text-xl block mb-1">{icon}</span>
                    <p className={`font-semibold text-sm ${payMode === mode ? 'text-accent-purple' : 'text-text-primary'}`}>{mode}</p>
                    <p className="text-text-muted text-xs">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}
            <button onClick={pay} disabled={saving || !payMode}
              className="w-full btn-primary flex items-center justify-center gap-2 py-3.5">
              {saving ? <><Loader2 className="w-4 h-4 animate-spin"/> Processing...</> : `Pay Rs.${price.total.toLocaleString()}`}
            </button>
          </div>
        )}

        {/* ── Step 4: Confirmation ────────────────── */}
        {step === 4 && (
          <div className="text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-teal-500/15 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-teal-400"/>
            </div>
            <div>
              <h3 className="text-xl font-bold text-text-primary">Booking Confirmed!</h3>
              <p className="text-text-muted text-sm mt-1">{createdBooking?.booking_id} · {vehicle.brand} {vehicle.model}</p>
            </div>

            {createdInvoice && (
              <div className="bg-bg-card border border-border rounded-xl p-4 text-sm text-left space-y-1.5">
                <p className="text-text-muted text-xs font-semibold uppercase tracking-wide mb-2">Invoice Summary — {createdInvoice.invoice_id}</p>
                {[
                  ['Rental',    `Rs.${createdInvoice.rental_amount?.toLocaleString()}`],
                  ['GST 18%',   `Rs.${createdInvoice.gst_amount?.toLocaleString()}`],
                  ['Deposit',   `Rs.${createdInvoice.security_deposit?.toLocaleString()}`],
                ].map(([l, v]) => (
                  <div key={l} className="flex justify-between text-text-secondary"><span>{l}</span><span>{v}</span></div>
                ))}
                <div className="flex justify-between font-bold text-text-primary border-t border-border pt-1.5">
                  <span>Total</span><span className="text-accent-purple">Rs.{createdInvoice.total_amount?.toLocaleString()}</span>
                </div>
                <p className="text-text-muted text-xs pt-1">Payment: {payMode}</p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={() => pdfData && generateInvoicePDF(pdfData)}
                disabled={pdfLoading || !pdfData}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                {pdfLoading
                  ? <><Loader2 className="w-4 h-4 animate-spin"/> Preparing PDF...</>
                  : <><Download className="w-4 h-4"/> Download Invoice PDF</>}
              </button>
              <button onClick={done} className="w-full btn-ghost border border-border">Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ──────────────────────────────────────────────────
//  Main page
// ──────────────────────────────────────────────────
export default function Booking() {
  const { data: vehicles = [], loading: vLoading, error: vError, refetch: refetchV } = useApi(getVehicles)
  const { data: customers = [], loading: cLoading } = useApi(getCustomers)
  const [liked,   setLiked]  = useState(new Set())
  const [filter,  setFilter] = useState('All')
  const [booking, setBooking] = useState(null)

  if (vLoading || cLoading) return <Spinner />
  if (vError) return <ErrorBox message={vError} onRetry={refetchV} />

  const types    = ['All', ...new Set(vehicles.map(v => v.type))]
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
                ${filter === t
                  ? 'bg-accent-purple border-accent-purple text-white'
                  : 'border-border text-text-muted hover:border-border-light hover:text-text-secondary'}`}>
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
        <BookingWizard
          vehicle={booking}
          customers={customers}
          onClose={() => setBooking(null)}
          onSuccess={refetchV}
        />
      )}
    </div>
  )
}
