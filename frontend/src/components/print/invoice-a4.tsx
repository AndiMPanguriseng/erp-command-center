import {
  getDaysOverdue,
  getEffectiveInvoiceStatus,
} from '@/lib/finance'
import { formatCurrency, formatDate } from '@/lib/format'
import { INVOICE_STATUS_LABELS } from '@/lib/status'
import type { InvoiceRecord } from '@/types/finance'

const ONES = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
]

function numberToIndonesianWords(n: number): string {
  const num = Math.floor(Math.abs(n))
  if (num < 12) {
    return ONES[num] ?? ''
  }
  if (num < 20) {
    return `${numberToIndonesianWords(num - 10)} Belas`
  }
  if (num < 100) {
    const tens = Math.floor(num / 10)
    const rem = num % 10
    return rem > 0
      ? `${ONES[tens]} Puluh ${numberToIndonesianWords(rem)}`
      : `${ONES[tens]} Puluh`
  }
  if (num < 200) {
    const rem = num - 100
    return rem > 0 ? `Seratus ${numberToIndonesianWords(rem)}` : 'Seratus'
  }
  if (num < 1_000) {
    const hundreds = Math.floor(num / 100)
    const rem = num % 100
    return rem > 0
      ? `${ONES[hundreds]} Ratus ${numberToIndonesianWords(rem)}`
      : `${ONES[hundreds]} Ratus`
  }
  if (num < 2_000) {
    const rem = num - 1_000
    return rem > 0 ? `Seribu ${numberToIndonesianWords(rem)}` : 'Seribu'
  }
  if (num < 1_000_000) {
    const thousands = Math.floor(num / 1_000)
    const rem = num % 1_000
    return rem > 0
      ? `${numberToIndonesianWords(thousands)} Ribu ${numberToIndonesianWords(rem)}`
      : `${numberToIndonesianWords(thousands)} Ribu`
  }
  if (num < 1_000_000_000) {
    const millions = Math.floor(num / 1_000_000)
    const rem = num % 1_000_000
    return rem > 0
      ? `${numberToIndonesianWords(millions)} Juta ${numberToIndonesianWords(rem)}`
      : `${numberToIndonesianWords(millions)} Juta`
  }
  if (num < 1_000_000_000_000) {
    const billions = Math.floor(num / 1_000_000_000)
    const rem = num % 1_000_000_000
    return rem > 0
      ? `${numberToIndonesianWords(billions)} Miliar ${numberToIndonesianWords(rem)}`
      : `${numberToIndonesianWords(billions)} Miliar`
  }
  const trillions = Math.floor(num / 1_000_000_000_000)
  const rem = num % 1_000_000_000_000
  return rem > 0
    ? `${numberToIndonesianWords(trillions)} Triliun ${numberToIndonesianWords(rem)}`
    : `${numberToIndonesianWords(trillions)} Triliun`
}

function formatTerbilang(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(Math.abs(amount)) : 0
  if (safeAmount === 0) {
    return 'Nol Rupiah'
  }
  return `${numberToIndonesianWords(safeAmount)} Rupiah`
}

export function InvoiceA4({ invoice }: { invoice: InvoiceRecord }) {
  const status = getEffectiveInvoiceStatus(invoice)
  const daysOverdue = getDaysOverdue(invoice.dueDate)
  const isPaid = status === 'PAID'
  const verifiedByName = invoice.payments[0]?.verifiedBy.fullName
  const { client } = invoice.project

  const taxRate = invoice.taxRate ?? 0
  const hasTax = taxRate > 0
  const subtotal =
    invoice.subtotal ??
    (hasTax
      ? Math.round((invoice.amount / (1 + taxRate / 100)) * 100) / 100
      : invoice.amount)
  const taxAmount = invoice.taxAmount ?? Math.max(invoice.amount - subtotal, 0)

  const contactParts = [client.phone, client.email].filter(Boolean).join(' • ')

  const stampTone = isPaid
    ? 'border-emerald-600 text-emerald-800'
    : status === 'OVERDUE' || daysOverdue > 0
      ? 'border-rose-600 text-rose-800'
      : 'border-amber-600 text-amber-800'

  return (
    <article className="print-a4-sheet mx-auto flex min-h-[1040px] w-[794px] max-w-[794px] shrink-0 flex-col justify-between gap-6 border border-slate-200 bg-white p-10 text-ink-primary shadow-sm">
      <div className="flex flex-col gap-6">
        {/* Official Letterhead */}
        <header className="flex items-start justify-between gap-4 border-b-2 border-brand-cyan pb-5">
          <div>
            <p className="text-base font-extrabold tracking-tight text-ink-primary">
              PT KARYAOPS TEKNIK NUSANTARA
            </p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Mechanical, Electrical, Plumbing (MEP) &amp; HVAC Engineering
              Services
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Jl. Andi Pangeran Pettarani No. 88, Makassar • NPWP:
              09.412.883.1-805.000
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-xl font-extrabold tracking-tight text-ink-primary">
              INVOICE
            </h1>
            <p className="mt-1 font-mono text-xs font-bold text-brand-cyan">
              {invoice.invoiceNumber}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-end gap-1.5">
              <span
                className={`inline-block rounded border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${stampTone}`}
              >
                {INVOICE_STATUS_LABELS[status]}
              </span>
              {!isPaid && daysOverdue > 0 ? (
                <span className="inline-block rounded border border-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-rose-800 uppercase">
                  TERLAMBAT {daysOverdue} HARI
                </span>
              ) : null}
            </div>
          </div>
        </header>

        {/* Client & Invoice Metadata */}
        <section className="grid grid-cols-2 gap-6 text-xs">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Ditagihkan Kepada
            </p>
            <p className="mt-1 font-bold text-ink-primary">
              {client.companyName}
            </p>
            {client.address ? (
              <p className="text-ink-secondary">{client.address}</p>
            ) : null}
            <p className="text-ink-muted">UP: {client.contactPerson}</p>
            {contactParts ? (
              <p className="text-[11px] text-ink-muted">{contactParts}</p>
            ) : null}
          </div>
          <div className="flex flex-col gap-1 text-right">
            <p>
              <span className="text-ink-muted">Referensi SPK:</span>{' '}
              <strong className="font-mono text-ink-primary">
                {invoice.project.projectCode}
              </strong>
            </p>
            {invoice.termLabel ? (
              <p>
                <span className="text-ink-muted">Termin:</span>{' '}
                <strong className="text-ink-primary">
                  {invoice.termLabel}
                </strong>
              </p>
            ) : null}
            <p>
              <span className="text-ink-muted">Tanggal Terbit:</span>{' '}
              <span className="font-mono text-ink-primary">
                {formatDate(invoice.createdAt)}
              </span>
            </p>
            <p>
              <span className="text-ink-muted">Jatuh Tempo:</span>{' '}
              <strong
                className={`font-mono ${
                  !isPaid && daysOverdue > 0
                    ? 'text-sem-danger'
                    : 'text-ink-primary'
                }`}
              >
                {formatDate(invoice.dueDate)}
              </strong>
            </p>
          </div>
        </section>

        {/* Main Billing Table */}
        <table className="w-full border border-slate-200 text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-ink-secondary">
            <tr>
              <th className="px-3 py-2.5 font-bold">Deskripsi Tagihan</th>
              <th className="px-3 py-2.5 text-right font-bold">
                {hasTax ? 'DPP' : 'Nominal'}
              </th>
              {hasTax ? (
                <th className="px-3 py-2.5 text-right font-bold">
                  PPN {taxRate}%
                </th>
              ) : null}
              <th className="px-3 py-2.5 text-right font-bold">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-3 font-semibold text-ink-primary">
                {invoice.termLabel ? `Tagihan ${invoice.termLabel} — ` : ''}
                {invoice.project.title}
                <span className="mt-0.5 block font-mono text-[11px] font-medium text-ink-muted">
                  Ref: {invoice.project.projectCode}
                </span>
              </td>
              <td className="px-3 py-3 text-right font-mono tabular-nums">
                {formatCurrency(hasTax ? subtotal : invoice.amount)}
              </td>
              {hasTax ? (
                <td className="px-3 py-3 text-right font-mono tabular-nums">
                  {formatCurrency(taxAmount)}
                </td>
              ) : null}
              <td className="px-3 py-3 text-right font-mono font-bold tabular-nums">
                {formatCurrency(invoice.amount)}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Totals & Terbilang Summary Card */}
        <section className="print-avoid-break flex justify-end">
          <div className="flex w-84 flex-col gap-1.5 rounded-xl border border-slate-200 p-4 text-xs">
            {hasTax ? (
              <>
                <div className="flex justify-between gap-4">
                  <span className="text-ink-secondary">Subtotal (DPP)</span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-ink-secondary">PPN {taxRate}%</span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
              </>
            ) : null}
            <div className="flex justify-between gap-4 border-t border-slate-200 pt-2 text-sm font-extrabold text-brand-cyan">
              <span>Total Tagihan</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(invoice.amount)}
              </span>
            </div>
            {invoice.totalPaid > 0 ? (
              <>
                <div className="flex justify-between gap-4 pt-1 text-sem-success">
                  <span>Sudah Dibayar</span>
                  <span className="font-mono font-bold tabular-nums">
                    {formatCurrency(invoice.totalPaid)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 font-bold">
                  <span className="text-ink-primary">Sisa Tagihan</span>
                  <span
                    className={`font-mono tabular-nums ${
                      isPaid ? 'text-sem-success' : 'text-sem-danger'
                    }`}
                  >
                    {formatCurrency(invoice.remaining)}
                  </span>
                </div>
              </>
            ) : null}
            <p className="border-t border-slate-100 pt-2 text-[11px] leading-snug text-ink-muted italic">
              Terbilang: {formatTerbilang(invoice.amount)}
            </p>
          </div>
        </section>

        {/* Payment History Table (if any) */}
        {invoice.payments.length > 0 ? (
          <section className="print-avoid-break flex flex-col gap-2">
            <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Riwayat Pembayaran Diterima
            </p>
            <table className="w-full border border-slate-200 text-left text-[11px]">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-ink-muted uppercase">
                <tr>
                  <th className="px-3 py-2">Tanggal</th>
                  <th className="px-3 py-2">Metode</th>
                  <th className="px-3 py-2">Verifikator</th>
                  <th className="px-3 py-2 text-right">Nominal Dibayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {invoice.payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-3 py-2 font-mono">
                      {formatDate(payment.paymentDate)}
                    </td>
                    <td className="px-3 py-2">{payment.method}</td>
                    <td className="px-3 py-2">{payment.verifiedBy.fullName}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-sem-success tabular-nums">
                      {formatCurrency(payment.amountPaid)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}
      </div>

      {/* Transfer Info & Finance Signature */}
      <footer className="print-avoid-break grid grid-cols-2 gap-6 border-t border-slate-200 pt-6 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="font-bold text-ink-primary">
            Pembayaran via Transfer Bank:
          </p>
          <p className="mt-1 text-ink-secondary">Bank Mandiri Cabang Makassar</p>
          <p className="mt-0.5 font-mono font-bold text-ink-primary">
            No. Rek: 123-00-0987654-3
          </p>
          <p className="text-ink-muted">a.n. PT KaryaOps Teknik Nusantara</p>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            Berita transfer:{' '}
            <strong className="font-mono text-ink-primary">
              {invoice.invoiceNumber}
            </strong>
          </p>
        </div>
        <div className="flex flex-col items-center justify-between text-center">
          <div>
            <p className="font-bold text-ink-primary">Finance &amp; Accounting</p>
            <p className="text-[11px] text-ink-muted">
              PT KaryaOps Teknik Nusantara
            </p>
          </div>
          <div className="h-16" />
          <p className="inline-block border-t border-slate-300 px-8 pt-1 font-bold text-ink-primary">
            {verifiedByName ?? 'Tim Finance'}
          </p>
        </div>
      </footer>
    </article>
  )
}
