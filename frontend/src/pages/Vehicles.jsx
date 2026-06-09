import { useState } from 'react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { Plus, Wrench, CheckCircle2, XCircle } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getVehicles, addVehicle } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

const statusIcon = {
  Available:   <CheckCircle2 className="w-4 h-4 text-teal-400" />,
  Rented:      <XCircle className="w-4 h-4 text-yellow-400" />,
  Maintenance: <Wrench className="w-4 h-4 text-red-400" />,
}

const typeColor = { Car: '#7c3aed', Bike: '#f97316', Bus: '#3b82f6' }

function FuelBar({ pct, color }) {
  return (
    <div className="h-1.5 bg-bg-hover rounded-full overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }}/>
    </div>
  )
}

export default function Vehicles() {
  const { data: vehicles = [], loading, error, refetch } = useApi(getVehicles)
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd]   = useState(false)
  const [form, setForm] = useState({ type: 'Car', brand: '', model: '', vehicle_number: '', rent_per_day: '', fuel_type: 'Petrol', seating_capacity: 5, engine_capacity: 150, passenger_capacity: 40 })
  const [saving, setSaving] = useState(false)

  if (loading) return <Spinner />
  if (error)   return <ErrorBox message={error} onRetry={refetch} />

  const current = selected || vehicles[0]
  const color = typeColor[current?.type] || '#7c3aed'
  const sparkData = Array.from({ length: 12 }, (_, i) => ({ v: Math.floor(Math.random() * 80 + 20) }))

  const handleAdd = async () => {
    setSaving(true)
    try {
      await addVehicle({ ...form, rent_per_day: parseFloat(form.rent_per_day) })
      setShowAdd(false)
      setForm({ type: 'Car', brand: '', model: '', vehicle_number: '', rent_per_day: '', fuel_type: 'Petrol', seating_capacity: 5, engine_capacity: 150, passenger_capacity: 40 })
      refetch()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Vehicles</h1>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4"/> Add Vehicle
        </button>
      </div>

      {vehicles.length === 0
        ? <Empty message="No vehicles in inventory. Add one to get started." />
        : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Spotlight */}
            {current && (
              <div className="card p-5 lg:col-span-1 flex flex-col gap-4">
                <div className="rounded-xl p-4 flex flex-col items-center gap-3"
                     style={{ background: `linear-gradient(135deg, ${color}22, ${color}11)`, border: `1px solid ${color}33` }}>
                  <svg viewBox="0 0 200 80" className="w-48" fill="none">
                    <path d="M12 52 Q16 32 52 27 L88 20 Q115 16 135 21 L165 28 Q180 32 182 42 L184 50 Q184 56 172 56 L22 56 Q12 56 12 52 Z" fill={color} opacity="0.9"/>
                    <path d="M56 27 Q66 12 88 10 L124 10 Q144 10 152 22" fill={color}/>
                    <path d="M60 26 Q68 13 88 11 L122 11 Q140 11 148 21 L122 24 Z" fill="#1a1a2e" opacity="0.7"/>
                    <circle cx="150" cy="56" r="12" fill="#13131f"/><circle cx="150" cy="56" r="7" fill="#2a2a40"/><circle cx="150" cy="56" r="3" fill={color}/>
                    <circle cx="52" cy="56" r="12" fill="#13131f"/><circle cx="52" cy="56" r="7" fill="#2a2a40"/><circle cx="52" cy="56" r="3" fill={color}/>
                  </svg>
                  <div className="text-center">
                    <p className="text-text-primary font-bold">{current.brand} {current.model}</p>
                    <p className="text-text-muted text-xs">{current.type} &nbsp;|&nbsp; {current.vehicle_id}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Number', current.vehicle_number],
                    ['Rent/Day', `Rs.${current.rent_per_day}`],
                    ['Status', current.status],
                    ['Type', current.type],
                  ].map(([l, v]) => (
                    <div key={l} className="bg-bg-hover rounded-xl p-3">
                      <p className="text-text-muted text-xs">{l}</p>
                      <p className="text-text-primary font-semibold text-sm mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between mb-1.5">
                    <p className="text-text-muted text-xs">Activity</p>
                    <p className="text-text-secondary text-xs font-medium">Last 12 sessions</p>
                  </div>
                  <ResponsiveContainer width="100%" height={50}>
                    <AreaChart data={sparkData}>
                      <defs>
                        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
                          <stop offset="95%" stopColor={color} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill="url(#sparkGrad)" dot={false}/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* List */}
            <div className="card p-5 lg:col-span-2">
              <h3 className="font-semibold text-text-primary mb-4">Fleet Inventory ({vehicles.length})</h3>
              <div className="space-y-2">
                {vehicles.map(v => {
                  const c = typeColor[v.type] || '#7c3aed'
                  return (
                    <div key={v.vehicle_id}
                      onClick={() => setSelected(v)}
                      className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all
                        ${current?.vehicle_id === v.vehicle_id ? 'bg-accent-purpleDim border border-accent-purple/30' : 'hover:bg-bg-hover border border-transparent'}`}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                           style={{ background: `${c}22` }}>
                        {statusIcon[v.status]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-text-primary font-medium text-sm truncate">{v.brand} {v.model}</p>
                        <p className="text-text-muted text-xs">{v.vehicle_id} &nbsp;|&nbsp; {v.vehicle_number}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-text-primary text-sm font-semibold">Rs.{v.rent_per_day}<span className="text-text-muted font-normal text-xs">/d</span></p>
                        <span className={`badge text-[10px] ${v.status === 'Available' ? 'text-teal-400 bg-teal-400/10' : v.status === 'Rented' ? 'text-yellow-400 bg-yellow-400/10' : 'text-red-400 bg-red-400/10'}`}>
                          {v.status}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      }

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowAdd(false)}/>
          <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 space-y-4 animate-fade-up">
            <h3 className="text-lg font-bold text-text-primary">Add New Vehicle</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-text-muted mb-1 block">Type</label>
                <select className="input-dark text-sm" value={form.type} onChange={set('type')}>
                  {['Car', 'Bike', 'Bus'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-text-muted mb-1 block">Fuel Type</label>
                <select className="input-dark text-sm" value={form.fuel_type} onChange={set('fuel_type')}>
                  {['Petrol', 'Diesel', 'Electric', 'CNG'].map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            {[['Brand', 'brand', 'text', 'Toyota'], ['Model', 'model', 'text', 'Innova'], ['Vehicle Number', 'vehicle_number', 'text', 'MH01AB1234'], ['Rent Per Day (Rs.)', 'rent_per_day', 'number', '1500']].map(([l, k, t, ph]) => (
              <div key={k}>
                <label className="text-xs text-text-muted mb-1 block">{l}</label>
                <input type={t} className="input-dark text-sm" placeholder={ph} value={form[k]} onChange={set(k)}/>
              </div>
            ))}
            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowAdd(false)} className="flex-1 btn-ghost border border-border">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 btn-primary">
                {saving ? 'Adding...' : 'Add Vehicle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
