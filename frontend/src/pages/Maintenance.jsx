import { useState } from 'react'
import { Wrench, Plus, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getMaintenance, getVehicles, scheduleMaintenance, completeMaintenance } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

const typeColor = { Routine: '#7c3aed', Repair: '#f97316', Insurance: '#14b8a6', Fitness: '#3b82f6' }

function ScheduleModal({ vehicles, onClose, onSuccess }) {
  const [form, setForm] = useState({ vehicle_id: '', service_type: 'Routine', service_date: '', service_cost: '', insurance_expiry: '', fitness_expiry: '' })
  const [saving, setSaving] = useState(false)

  const handle = async () => {
    if (!form.vehicle_id || !form.service_date) { alert('Vehicle and service date are required'); return }
    setSaving(true)
    try { await scheduleMaintenance({ ...form, service_cost: parseFloat(form.service_cost) || 0 }); onSuccess(); onClose() }
    catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 space-y-4 animate-fade-up overflow-y-auto max-h-[90vh]">
        <h3 className="text-lg font-bold text-text-primary">Schedule Service</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="text-xs text-text-muted mb-1 block">Vehicle</label>
            <select className="input-dark text-sm" value={form.vehicle_id} onChange={e => setForm(p => ({...p, vehicle_id: e.target.value}))}>
              <option value="">-- Select vehicle --</option>
              {vehicles.map(v => <option key={v.vehicle_id} value={v.vehicle_id}>{v.brand} {v.model} ({v.vehicle_id})</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Service Type</label>
            <select className="input-dark text-sm" value={form.service_type} onChange={e => setForm(p => ({...p, service_type: e.target.value}))}>
              {['Routine','Repair','Insurance','Fitness'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Service Date</label>
            <input type="date" className="input-dark text-sm" value={form.service_date} onChange={e => setForm(p => ({...p, service_date: e.target.value}))}/>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Cost (Rs.)</label>
            <input type="number" className="input-dark text-sm" placeholder="0" value={form.service_cost} onChange={e => setForm(p => ({...p, service_cost: e.target.value}))}/>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Insurance Expiry</label>
            <input type="date" className="input-dark text-sm" value={form.insurance_expiry} onChange={e => setForm(p => ({...p, insurance_expiry: e.target.value}))}/>
          </div>
          <div className="col-span-2">
            <label className="text-xs text-text-muted mb-1 block">Fitness Expiry</label>
            <input type="date" className="input-dark text-sm" value={form.fitness_expiry} onChange={e => setForm(p => ({...p, fitness_expiry: e.target.value}))}/>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-ghost border border-border">Cancel</button>
          <button onClick={handle} disabled={saving} className="flex-1 btn-primary">
            {saving ? 'Scheduling...' : 'Schedule'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Maintenance() {
  const { data: records = [], loading: mLoading, error: mError, refetch } = useApi(getMaintenance)
  const { data: vehicles = [], loading: vLoading } = useApi(getVehicles)
  const [showSchedule, setShowSchedule] = useState(false)
  const [completing, setCompleting] = useState(null)

  if (mLoading || vLoading) return <Spinner />
  if (mError) return <ErrorBox message={mError} onRetry={refetch} />

  const scheduled = records.filter(r => r.status !== 'Completed')
  const completed = records.filter(r => r.status === 'Completed')
  const totalCost = records.reduce((a, r) => a + (r.service_cost || 0), 0)

  const handleComplete = async (id) => {
    setCompleting(id)
    try { await completeMaintenance(id); refetch() }
    catch (e) { alert(e.message) }
    finally { setCompleting(null) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Maintenance</h1>
        <button onClick={() => setShowSchedule(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4"/> Schedule Service
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [Wrench,        'Total Services',  records.length,                       '#7c3aed'],
          [Clock,         'Scheduled',        scheduled.length,                     '#f59e0b'],
          [CheckCircle2,  'Completed',        completed.length,                     '#14b8a6'],
          [AlertTriangle, 'Total Cost',       `Rs.${totalCost.toLocaleString()}`,   '#f97316'],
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

      {records.length === 0
        ? <Empty message="No maintenance records yet." />
        : (
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-semibold text-text-primary">Service Records</h3>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['ID','Vehicle','Type','Date','Cost','Ins. Expiry','Action'].map(h => (
                    <th key={h} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map(r => {
                  const color = typeColor[r.service_type] || '#7c3aed'
                  const isCompleted = r.status === 'Completed'
                  return (
                    <tr key={r.maintenance_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                      <td className="px-4 py-3 font-mono text-text-secondary text-xs">{r.maintenance_id}</td>
                      <td className="px-4 py-3 text-text-primary">{r.vehicle_id}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 text-text-secondary text-xs">
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }}/>
                          {r.service_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-secondary text-xs">{r.service_date}</td>
                      <td className="px-4 py-3 text-text-secondary">Rs.{(r.service_cost || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-text-secondary text-xs">{r.insurance_expiry || '—'}</td>
                      <td className="px-4 py-3">
                        {isCompleted
                          ? <span className="badge text-teal-400 bg-teal-400/10 text-xs">Done</span>
                          : (
                            <button onClick={() => handleComplete(r.maintenance_id)} disabled={completing === r.maintenance_id}
                              className="btn-primary py-1.5 px-3 text-xs">
                              {completing === r.maintenance_id ? '...' : 'Mark Done'}
                            </button>
                          )
                        }
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      }

      {showSchedule && (
        <ScheduleModal vehicles={vehicles} onClose={() => setShowSchedule(false)} onSuccess={refetch}/>
      )}
    </div>
  )
}
