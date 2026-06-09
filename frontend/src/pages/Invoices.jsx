import { useState } from 'react'
import { FileText, Plus, Download, Loader2 } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { getInvoices, getBookings, generateInvoice, getFullInvoice } from '../api'
import { Spinner, ErrorBox, Empty } from '../components/StateUI'
import { generateInvoicePDF } from '../utils/generateInvoicePDF'

function InvoiceDetail({ inv, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-md p-6 animate-fade-up">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-xl font-bold text-text-primary">{inv.invoice_id}</h3>
            <p className="text-text-muted text-xs">Booking: {inv.booking_id}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-accent-purple flex items-center justify-center">
            <FileText className="w-5 h-5 text-white"/>
          </div>
        </div>
        <div className="border-t border-border pt-4 space-y-2">
          {[
            ['Rental Amount',    `Rs.${inv.rental_amount?.toLocaleString()}`],
            ['GST (18%)',         `Rs.${inv.gst_amount?.toLocaleString()}`],
            inv.late_penalty > 0  ? ['Late Penalty',  `Rs.${inv.late_penalty?.toLocaleString()}`]  : null,
            inv.damage_charge > 0 ? ['Damage Charge', `Rs.${inv.damage_charge?.toLocaleString()}`] : null,
            ['Security Deposit', `Rs.${inv.security_deposit?.toLocaleString()}`],
          ].filter(Boolean).map(([l, v]) => (
            <div key={l} className="flex justify-between text-sm">
              <span className="text-text-muted">{l}</span>
              <span className={l.includes('Penalty') || l.includes('Damage') ? 'text-orange-400' : 'text-text-secondary'}>{v}</span>
            </div>
          ))}
          <div className="flex justify-between text-base font-bold border-t border-border pt-2 mt-2">
            <span className="text-text-primary">Total</span>
            <span className="text-accent-purple">Rs.{inv.total_amount?.toLocaleString()}</span>
          </div>
        </div>
        <button onClick={onClose} className="w-full btn-ghost border border-border mt-5">Close</button>
      </div>
    </div>
  )
}

function GenModal({ bookings, onClose, onSuccess }) {
  const [form, setForm] = useState({ booking_id: '', damage_charge: 0, security_deposit: 2000 })
  const [saving, setSaving] = useState(false)

  const handle = async () => {
    setSaving(true)
    try { await generateInvoice(form); onSuccess(); onClose() }
    catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose}/>
      <div className="relative bg-bg-secondary border border-border rounded-2xl w-full max-w-sm p-6 space-y-4 animate-fade-up">
        <h3 className="text-lg font-bold text-text-primary">Generate Invoice</h3>
        <div>
          <label className="text-xs text-text-muted mb-1 block">Booking</label>
          <select className="input-dark text-sm" value={form.booking_id} onChange={e => setForm(p => ({...p, booking_id: e.target.value}))}>
            <option value="">-- Select booking --</option>
            {bookings.filter(b => b.booking_status !== 'Cancelled').map(b => <option key={b.booking_id} value={b.booking_id}>{b.booking_id}</option>)}
          </select>
        </div>
        {[['Damage Charge (Rs.)', 'damage_charge'], ['Security Deposit (Rs.)', 'security_deposit']].map(([l, k]) => (
          <div key={k}>
            <label className="text-xs text-text-muted mb-1 block">{l}</label>
            <input type="number" className="input-dark text-sm" value={form[k]} onChange={e => setForm(p => ({...p, [k]: e.target.value}))}/>
          </div>
        ))}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-ghost border border-border">Cancel</button>
          <button onClick={handle} disabled={saving || !form.booking_id} className="flex-1 btn-primary">
            {saving ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Invoices() {
  const { data: invoices = [], loading: iLoading, error: iError, refetch } = useApi(getInvoices)
  const { data: bookings = [], loading: bLoading } = useApi(getBookings)
  const [selected,    setSelected]    = useState(null)
  const [showGen,     setShowGen]     = useState(false)
  const [downloading, setDownloading] = useState(null)

  const handleDownload = async (e, invId) => {
    e.stopPropagation()
    setDownloading(invId)
    try {
      const full = await getFullInvoice(invId)
      generateInvoicePDF(full)
    } catch (err) { alert('Could not generate PDF: ' + err.message) }
    finally { setDownloading(null) }
  }

  if (iLoading || bLoading) return <Spinner />
  if (iError) return <ErrorBox message={iError} onRetry={refetch} />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Invoices</h1>
        <button onClick={() => setShowGen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4"/> Generate Invoice
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          ['Total Invoiced', `Rs.${invoices.reduce((a, i) => a + (i.total_amount || 0), 0).toLocaleString()}`, '#7c3aed'],
          ['Total GST',      `Rs.${invoices.reduce((a, i) => a + (i.gst_amount || 0), 0).toLocaleString()}`, '#3b82f6'],
          ['Penalties',      `Rs.${invoices.reduce((a, i) => a + (i.late_penalty || 0), 0).toLocaleString()}`, '#f97316'],
        ].map(([l, v, c]) => (
          <div key={l} className="card p-4">
            <p className="text-text-muted text-xs mb-1">{l}</p>
            <p className="text-xl font-bold" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </div>

      {invoices.length === 0
        ? <Empty message="No invoices generated yet." />
        : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {invoices.map(inv => (
              <div key={inv.invoice_id} onClick={() => setSelected(inv)}
                className="card p-5 cursor-pointer hover:border-border-light transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-accent-purpleDim flex items-center justify-center">
                      <FileText className="w-4 h-4 text-accent-purple"/>
                    </div>
                    <div>
                      <p className="text-text-primary font-semibold text-sm">{inv.invoice_id}</p>
                      <p className="text-text-muted text-xs">{inv.booking_id}</p>
                    </div>
                  </div>
                  <p className="text-accent-purple font-bold">Rs.{inv.total_amount?.toLocaleString()}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[['Rental', `Rs.${inv.rental_amount?.toLocaleString()}`], ['GST', `Rs.${inv.gst_amount?.toLocaleString()}`], ['Deposit', `Rs.${inv.security_deposit?.toLocaleString()}`]].map(([l, v]) => (
                    <div key={l} className="bg-bg-hover rounded-lg p-2">
                      <p className="text-text-muted">{l}</p>
                      <p className="text-text-secondary font-medium mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
                {inv.late_penalty > 0 && (
                  <p className="mt-2 text-orange-400 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400"/>
                    Late penalty: Rs.{inv.late_penalty?.toLocaleString()}
                  </p>
                )}
                <button
                  onClick={e => handleDownload(e, inv.invoice_id)}
                  disabled={downloading === inv.invoice_id}
                  className="mt-3 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl border border-border text-text-muted hover:border-accent-purple hover:text-accent-purple transition-all text-xs font-medium disabled:opacity-60"
                >
                  {downloading === inv.invoice_id
                    ? <><Loader2 className="w-3 h-3 animate-spin"/> Generating...</>
                    : <><Download className="w-3 h-3"/> Download PDF</>}
                </button>
              </div>
            ))}
          </div>
        )
      }

      {selected  && <InvoiceDetail inv={selected} onClose={() => setSelected(null)}/>}
      {showGen   && <GenModal bookings={bookings} onClose={() => setShowGen(false)} onSuccess={refetch}/>}
    </div>
  )
}
