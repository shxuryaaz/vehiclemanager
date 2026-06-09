import { useState } from 'react'
import { Plus, Search, UserCheck, Phone, MapPin, FileText } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getCustomers, registerCustomer } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'

export default function Customers() {
  const { data: customers = [], loading, error, refetch } = useApi(getCustomers)
  const [search, setSearch]   = useState('')
  const [selected, setSelected] = useState(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm]       = useState({ name: '', mobile: '', address: '', license_no: '' })
  const [saving, setSaving]   = useState(false)

  if (loading) return <Spinner />
  if (error)   return <ErrorBox message={error} onRetry={refetch} />

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.customer_id.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    if (!form.name || !form.mobile || !form.address || !form.license_no) return
    setSaving(true)
    try {
      await registerCustomer(form)
      setShowAdd(false)
      setForm({ name: '', mobile: '', address: '', license_no: '' })
      refetch()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Customers</h1>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4"/> Register Customer
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Total Customers', customers.length, '#7c3aed'],
          ['Active',  customers.filter(c => c.rental_history?.length > 0).length, '#14b8a6'],
          ['No Rentals', customers.filter(c => !c.rental_history?.length).length, '#f97316'],
          ['Avg Rentals', customers.length ? (customers.reduce((a, c) => a + (c.rental_history?.length || 0), 0) / customers.length).toFixed(1) : 0, '#3b82f6'],
        ].map(([label, val, color]) => (
          <div key={label} className="card p-4">
            <p className="text-text-muted text-xs mb-1">{label}</p>
            <p className="text-2xl font-bold" style={{ color }}>{val}</p>
          </div>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"/>
        <input className="input-dark pl-9 text-sm" placeholder="Search by name or ID..."
               value={search} onChange={e => setSearch(e.target.value)}/>
      </div>

      {filtered.length === 0
        ? <Empty message="No customers registered yet." />
        : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Customer', 'Mobile', 'Address', 'License', 'Rentals', ''].map(h => (
                    <th key={h} className="text-left text-text-muted font-medium px-4 py-3 text-xs uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.customer_id} className="border-b border-border/50 hover:bg-bg-hover transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent-purple/20 flex items-center justify-center text-accent-purple font-bold text-sm flex-shrink-0">
                          {c.name[0]}
                        </div>
                        <div>
                          <p className="text-text-primary font-medium">{c.name}</p>
                          <p className="text-text-muted text-xs">{c.customer_id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{c.mobile_number}</td>
                    <td className="px-4 py-3 text-text-secondary">{c.address}</td>
                    <td className="px-4 py-3 text-text-secondary font-mono text-xs">{c.driving_license_number}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-bg-hover rounded-full overflow-hidden">
                          <div className="h-full bg-accent-purple rounded-full"
                               style={{ width: `${Math.min((c.rental_history?.length || 0) / 15 * 100, 100)}%` }}/>
                        </div>
                        <span className="text-text-secondary">{c.rental_history?.length || 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(c)} className="btn-ghost text-xs py-1 px-3 border border-border">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setSelected(null)}/>
          <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 animate-fade-up">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-accent-purple/20 flex items-center justify-center text-accent-purple font-bold text-2xl">
                {selected.name[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-text-primary">{selected.name}</h3>
                <p className="text-text-muted text-sm">{selected.customer_id}</p>
              </div>
            </div>
            <div className="space-y-3">
              {[
                [Phone,     'Mobile',          selected.mobile_number],
                [MapPin,    'Address',          selected.address],
                [UserCheck, 'License',          selected.driving_license_number],
                [FileText,  'Total Rentals',    selected.rental_history?.length || 0],
              ].map(([Icon, label, val]) => (
                <div key={label} className="flex items-center gap-3 p-3 bg-bg-hover rounded-xl">
                  <Icon className="w-4 h-4 text-accent-purple flex-shrink-0"/>
                  <div>
                    <p className="text-text-muted text-xs">{label}</p>
                    <p className="text-text-primary text-sm font-medium">{val}</p>
                  </div>
                </div>
              ))}
            </div>
            {selected.rental_history?.length > 0 && (
              <div className="mt-4">
                <p className="text-text-muted text-xs mb-2">Rental History</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.rental_history.map(bid => (
                    <span key={bid} className="badge text-xs text-accent-purple bg-accent-purpleDim">{bid}</span>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => setSelected(null)} className="w-full btn-ghost border border-border mt-4">Close</button>
          </div>
        </div>
      )}

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setShowAdd(false)}/>
          <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 space-y-4 animate-fade-up">
            <h3 className="text-lg font-bold text-text-primary">Register Customer</h3>
            {[
              ['Full Name',            'name',       'text', 'Arjun Sharma'],
              ['Mobile Number',        'mobile',     'tel',  '9876543210'],
              ['Address',              'address',    'text', 'City, State'],
              ['Driving License No.',  'license_no', 'text', 'MH01-XXXXXXXX'],
            ].map(([l, k, t, ph]) => (
              <div key={k}>
                <label className="text-xs text-text-muted mb-1 block">{l}</label>
                <input type={t} className="input-dark text-sm" placeholder={ph} value={form[k]} onChange={set(k)}/>
              </div>
            ))}
            <div className="flex gap-3 pt-1">
              <button onClick={() => setShowAdd(false)} className="flex-1 btn-ghost border border-border">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2">
                {saving && <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
                Register
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
