import { getEffectiveInvoiceStatus } from '@/lib/finance'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
} from '@/lib/status'
import type { InvoiceRecord } from '@/types/finance'

export function InvoiceA4({ invoice }: { invoice: InvoiceRecord }) {
  const status = getEffectiveInvoiceStatus(invoice)
  const verifiedByName = invoice.payments[0]?.verifiedBy.fullName

  return (
    <article className="mx-auto flex min-h-[1040px] w-[794px] shrink-0 flex-col justify-between gap-6 bg-white p-10 text-sm text-slate-900">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4 border-b-2 border-indigo-600 pb-5">
          <div>
            <p className="text-xl font-bold text-indigo-600">
              PT KARYAOPS INDONESIA
            </p>
            <p className="text-[11px] text-slate-500">
              Jl. A.P. Pettarani No. 88, Makassar • NPWP: 09.412.883.1-805.000
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold tracking-wide text-indigo-600">
              INVOICE TAGIHAN
            </p>
            <span
              className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                INVOICE_STATUS_BADGES[status]
              }`}
            >
              {INVOICE_STATUS_LABELS[status]}
            </span>
            <p className="mt-1 font-mono text-xs font-bold">
              {invoice.invoiceNumber}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded border border-slate-200 bg-slate-50 p-4 text-[12px]">
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Ditagihkan Kepada
            </p>
            <p className="text-sm font-bold text-slate-900">
              {invoice.project.client.companyName}
            </p>
            <p className="text-slate-500">
              {invoice.project.client.contactPerson}
            </p>
            <p className="mt-1 text-slate-500">
              Proyek: {invoice.project.projectCode} — {invoice.project.title}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Jatuh Tempo &amp; Tanggal Terbit
            </p>
            <p className="text-sm font-bold text-indigo-600">
              {formatDate(invoice.dueDate)}
            </p>
            <p className="text-slate-500">
              Diterbitkan {formatDate(invoice.createdAt)}
            </p>
          </div>
        </div>

        <table className="w-full border border-slate-300 text-left text-[12px]">
          <thead className="bg-slate-100 text-[10px] font-semibold uppercase">
            <tr>
              <th className="w-12 border-b border-slate-300 p-3">No</th>
              <th className="border-b border-slate-300 p-3">
                Deskripsi Tagihan
              </th>
              <th className="border-b border-slate-300 p-3 text-right">
                Nominal (Rp)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b border-slate-200 p-3">1</td>
              <td className="border-b border-slate-200 p-3">
                Tagihan proyek {invoice.project.projectCode} —{' '}
                {invoice.project.title}
              </td>
              <td className="border-b border-slate-200 p-3 text-right tabular-nums">
                {formatCurrency(invoice.amount)}
              </td>
            </tr>
          </tbody>
          <tfoot className="text-[12px]">
            <tr>
              <td colSpan={2} className="p-3 text-right font-semibold">
                Total Tagihan
              </td>
              <td className="p-3 text-right font-bold tabular-nums">
                {formatCurrency(invoice.amount)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="p-3 text-right text-slate-500">
                Sudah Dibayar
              </td>
              <td className="p-3 text-right font-semibold tabular-nums text-emerald-600">
                {formatCurrency(invoice.totalPaid)}
              </td>
            </tr>
            <tr className="bg-slate-50">
              <td
                colSpan={2}
                className="border-t border-slate-300 p-3 text-right font-bold"
              >
                Sisa Tagihan Jatuh Tempo
              </td>
              <td className="border-t border-slate-300 p-3 text-right font-bold tabular-nums text-rose-600">
                {formatCurrency(invoice.remaining)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="rounded border border-slate-200 p-4 text-[11px] leading-relaxed text-slate-600">
          <p className="mb-1 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
            Rekening Pembayaran
          </p>
          <p>
            Bank Mandiri • No. Rekening 123-00-0987654-3 • a.n. PT KaryaOps
            Indonesia
          </p>
          <p>
            Mohon cantumkan nomor{' '}
            <span className="font-mono font-bold text-slate-900">
              {invoice.invoiceNumber}
            </span>{' '}
            pada berita transfer.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[12px]">
        <div>
          <p className="mb-16 text-slate-500">
            Diterbitkan Oleh (Tim Finance)
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {verifiedByName ?? 'Tim Finance'} — Finance
          </p>
        </div>
        <div>
          <p className="mb-16 text-slate-500">
            Diterima Oleh ({invoice.project.client.companyName})
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {invoice.project.client.contactPerson}
          </p>
        </div>
      </div>
    </article>
  )
}
