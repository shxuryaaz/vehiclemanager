import { useState } from 'react'
import { User, Bell, Shield, Database, Globe, ChevronRight } from 'lucide-react'

const SECTIONS = [
  { icon: User,     label: 'Profile',        desc: 'Name, email, avatar'         },
  { icon: Bell,     label: 'Notifications',  desc: 'Alerts and reminders'         },
  { icon: Shield,   label: 'Security',       desc: 'Password and 2FA'             },
  { icon: Database, label: 'Data & Backup',  desc: 'Export and restore data'      },
  { icon: Globe,    label: 'System',         desc: 'Currency, timezone, language' },
]

export default function Settings() {
  const [active, setActive] = useState('Profile')
  const [form, setForm] = useState({
    name: 'Admin User', email: 'admin@vrm.in', phone: '9876543210',
    currency: 'INR', timezone: 'Asia/Kolkata', gstRate: '18',
  })
  const set = k => e => setForm(p => ({...p, [k]: e.target.value}))

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar nav */}
        <div className="card p-3 space-y-1 lg:col-span-1 h-fit">
          {SECTIONS.map(({ icon: Icon, label, desc }) => (
            <button
              key={label}
              onClick={() => setActive(label)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all
                ${active === label ? 'bg-accent-purpleDim border border-accent-purple/20' : 'hover:bg-bg-hover'}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
                ${active === label ? 'bg-accent-purple' : 'bg-bg-hover'}`}>
                <Icon className={`w-4 h-4 ${active === label ? 'text-white' : 'text-text-muted'}`}/>
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${active === label ? 'text-accent-purple' : 'text-text-secondary'}`}>{label}</p>
                <p className="text-text-muted text-xs truncate">{desc}</p>
              </div>
              <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${active === label ? 'text-accent-purple' : 'text-text-muted'}`}/>
            </button>
          ))}
        </div>

        {/* Content panel */}
        <div className="card p-6 lg:col-span-3 space-y-6">
          {active === 'Profile' && (
            <>
              <h3 className="font-semibold text-text-primary border-b border-border pb-3">Profile Settings</h3>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                  A
                </div>
                <div>
                  <p className="text-text-primary font-medium">{form.name}</p>
                  <p className="text-text-muted text-sm">{form.email}</p>
                  <button className="text-accent-purple text-xs mt-1 hover:underline">Change photo</button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[['Full Name', 'name', 'text'], ['Email', 'email', 'email'], ['Phone', 'phone', 'tel']].map(([l, k, t]) => (
                  <div key={k}>
                    <label className="text-text-muted text-xs mb-1 block">{l}</label>
                    <input type={t} className="input-dark text-sm" value={form[k]} onChange={set(k)}/>
                  </div>
                ))}
              </div>
              <button className="btn-primary px-6">Save Changes</button>
            </>
          )}

          {active === 'System' && (
            <>
              <h3 className="font-semibold text-text-primary border-b border-border pb-3">System Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-text-muted text-xs mb-1 block">Currency</label>
                  <select className="input-dark text-sm" value={form.currency} onChange={set('currency')}>
                    {['INR', 'USD', 'EUR'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-text-muted text-xs mb-1 block">Timezone</label>
                  <select className="input-dark text-sm" value={form.timezone} onChange={set('timezone')}>
                    {['Asia/Kolkata', 'UTC', 'America/New_York'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-text-muted text-xs mb-1 block">GST Rate (%)</label>
                  <input type="number" className="input-dark text-sm" value={form.gstRate} onChange={set('gstRate')}/>
                </div>
              </div>
              <button className="btn-primary px-6">Save Settings</button>
            </>
          )}

          {active === 'Data & Backup' && (
            <>
              <h3 className="font-semibold text-text-primary border-b border-border pb-3">Data & Backup</h3>
              <div className="space-y-3">
                {[
                  ['Export All Data',     'Download complete JSON backup', '#7c3aed'],
                  ['Import Data',         'Restore from a backup file',   '#3b82f6'],
                  ['Clear Booking Data',  'Remove all booking records',   '#f97316'],
                  ['Reset System',        'Factory reset — cannot undo',  '#ef4444'],
                ].map(([label, desc, color]) => (
                  <div key={label} className="flex items-center justify-between p-4 bg-bg-hover rounded-xl">
                    <div>
                      <p className="text-text-primary text-sm font-medium">{label}</p>
                      <p className="text-text-muted text-xs">{desc}</p>
                    </div>
                    <button
                      className="px-4 py-1.5 rounded-xl text-sm font-medium border transition-all hover:opacity-80"
                      style={{ color, borderColor: `${color}40`, background: `${color}10` }}
                      onClick={() => alert(`${label} triggered`)}>
                      Run
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {(active === 'Notifications' || active === 'Security') && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-accent-purpleDim flex items-center justify-center mb-4">
                {active === 'Notifications' ? <Bell className="w-7 h-7 text-accent-purple"/> : <Shield className="w-7 h-7 text-accent-purple"/>}
              </div>
              <h3 className="text-text-primary font-semibold mb-2">{active}</h3>
              <p className="text-text-muted text-sm max-w-xs">This section is available in the full backend-connected version.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
