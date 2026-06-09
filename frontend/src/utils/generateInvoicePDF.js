import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function generateInvoicePDF(d) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const purple = [124, 58, 237]
  const dark   = [30, 30, 50]
  const gray   = [120, 120, 140]

  // ── Header bar ──────────────────────────────────────────────
  doc.setFillColor(...purple)
  doc.rect(0, 0, W, 52, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(255, 255, 255)
  doc.text('VRM', 40, 33)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Vehicle Rental Management', 78, 23)
  doc.text('Tax Invoice', 78, 37)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(d.invoice_id,   W - 40, 23, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Date: ${d.invoice_date}`, W - 40, 37, { align: 'right' })
  doc.text(`Booking: ${d.booking_id}`, W - 40, 48, { align: 'right' })

  // ── Section helper ────────────────────────────────────────
  let y = 72

  const section = (title) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...purple)
    doc.text(title.toUpperCase(), 40, y)
    doc.setDrawColor(...purple)
    doc.setLineWidth(0.5)
    doc.line(40, y + 3, W - 40, y + 3)
    y += 16
  }

  const row = (label, value, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(9.5)
    doc.setTextColor(...gray)
    doc.text(label, 40, y)
    doc.setTextColor(...(bold ? purple : dark))
    doc.text(String(value), W - 40, y, { align: 'right' })
    y += 15
  }

  // ── Customer ─────────────────────────────────────────────
  section('Customer Details')
  const c = d.customer
  row('Name',       c.name)
  row('License No.',c.license)
  row('Mobile',     c.mobile)
  row('Address',    c.address)
  y += 6

  // ── Vehicle ──────────────────────────────────────────────
  section('Vehicle Details')
  const v = d.vehicle
  row('Vehicle',    `${v.brand} ${v.model}`)
  row('Reg. No.',   v.number)
  row('Type',       v.type)
  row('Fuel',       v.fuel_type)
  y += 6

  // ── Trip ────────────────────────────────────────────────
  section('Trip Details')
  const t = d.trip
  if (t.pickup_location)  row('Pickup',   t.pickup_location)
  if (t.dropoff_location) row('Dropoff',  t.dropoff_location)
  row('Start Date',  t.booking_date)
  row('Return Date', t.return_date)
  row('Duration',    `${t.rental_days} day${t.rental_days !== 1 ? 's' : ''}`)
  y += 6

  // ── Charges table ────────────────────────────────────────
  section('Charges')
  const ch = d.charges

  const tableRows = [
    ['Rental',          `Rs. ${ch.rental_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
    ['GST @ 18%',       `Rs. ${ch.gst_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
  ]
  if (ch.damage_charge  > 0) tableRows.push(['Damage Charge',  `Rs. ${ch.damage_charge.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`])
  if (ch.late_penalty   > 0) tableRows.push(['Late Penalty',   `Rs. ${ch.late_penalty.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`])
  tableRows.push(['Security Deposit', `Rs. ${ch.security_deposit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`])

  autoTable(doc, {
    startY: y,
    margin: { left: 40, right: 40 },
    head: [['Description', 'Amount']],
    body: tableRows,
    foot: [['Total', `Rs. ${ch.total_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`]],
    styles:      { fontSize: 9.5, cellPadding: 5 },
    headStyles:  { fillColor: purple, textColor: 255, fontStyle: 'bold' },
    footStyles:  { fillColor: [245, 240, 255], textColor: purple, fontStyle: 'bold', fontSize: 11 },
    alternateRowStyles: { fillColor: [250, 248, 255] },
    columnStyles: { 1: { halign: 'right' } },
  })

  y = doc.lastAutoTable.finalY + 14

  // ── Payment ─────────────────────────────────────────────
  section('Payment')
  const p = d.payment
  row('Mode',   p.mode)
  row('Status', p.status)
  if (p.date) row('Date', p.date)
  y += 10

  // ── Footer ───────────────────────────────────────────────
  doc.setFillColor(245, 240, 255)
  doc.roundedRect(40, y, W - 80, 28, 4, 4, 'F')
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.setTextColor(...gray)
  doc.text(
    'Thank you for choosing VRM. This is a computer-generated invoice.',
    W / 2, y + 17,
    { align: 'center' }
  )

  doc.save(`VRM-Invoice-${d.invoice_id}.pdf`)
}
