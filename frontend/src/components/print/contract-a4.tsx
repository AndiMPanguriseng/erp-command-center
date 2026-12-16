import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
} from '@/lib/status'
import type { Contract } from '@/types/contracts'

export function ContractA4({
  contract,
  ownerName,
}: {
  contract: Contract
  ownerName: string
}) {
  const scopeLines = contract.quotation.scopeOfWork
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const rows = scopeLines.length > 0 ? scopeLines : [contract.quotation.title]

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
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                CONTRACT_STATUS_BADGES[contract.status]
              }`}
            >
              {CONTRACT_STATUS_LABELS[contract.status]}
            </span>
            <p className="mt-1 font-mono text-xs font-bold">
              {contract.contractNumber}
            </p>
            <p className="text-[11px] text-slate-500">
              {formatDate(contract.createdAt)}
            </p>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-lg font-bold tracking-wide uppercase">
            Perjanjian Kerja Sama Proyek
          </h1>
          <p className="text-[11px] text-slate-500">
            Nomor Referensi Quotation: {contract.quotation.quotationCode}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded border border-slate-200 bg-slate-50 p-4 text-[12px]">
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Pihak Kedua (Klien)
            </p>
            <p className="text-sm font-bold text-slate-900">
              {contract.client.companyName}
            </p>
            <p className="text-slate-500">
              {contract.client.address ?? contract.client.contactPerson}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Jangka Waktu &amp; Nilai Kontrak
            </p>
            <p className="text-sm font-bold tabular-nums text-indigo-600">
              {formatCurrency(contract.totalValue)}
            </p>
            <p className="text-slate-500">
              Berlaku sejak {formatDate(contract.createdAt)}
            </p>
          </div>
        </div>

        <table className="w-full border border-slate-300 text-left text-[12px]">
          <thead className="bg-slate-100 text-[10px] font-semibold uppercase">
            <tr>
              <th className="border-b border-slate-300 p-3">No</th>
              <th className="border-b border-slate-300 p-3">Lingkup Pekerjaan</th>
              <th className="border-b border-slate-300 p-3 text-right">
                Nilai (Rp)
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((line, index) => (
              <tr key={`${index}-${line.slice(0, 12)}`}>
                <td className="border-b border-slate-200 p-3">{index + 1}</td>
                <td className="border-b border-slate-200 p-3">{line}</td>
                <td className="border-b border-slate-200 p-3 text-right tabular-nums">
                  {rows.length === 1 ? formatCurrency(contract.totalValue) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 text-sm font-bold">
            <tr>
              <td
                colSpan={2}
                className="border-t border-slate-300 p-3 text-right"
              >
                Total Nilai Kontrak
              </td>
              <td className="border-t border-slate-300 p-3 text-right tabular-nums text-indigo-600">
                {formatCurrency(contract.totalValue)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div>
          <p className="mb-1 text-[11px] font-semibold text-slate-500">
            Syarat &amp; Ketentuan
          </p>
          <p className="whitespace-pre-line text-[11px] leading-relaxed text-slate-600">
            {contract.termsAndCond}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[12px]">
        <div>
          <p className="mb-16 text-slate-500">
            Disetujui Oleh (PT KaryaOps Indonesia)
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {contract.approvedBy?.fullName ?? ownerName} — Owner
          </p>
        </div>
        <div>
          <p className="mb-16 text-slate-500">
            Disetujui Oleh ({contract.client.companyName})
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {contract.client.contactPerson}
          </p>
        </div>
      </div>
    </article>
  )
}
