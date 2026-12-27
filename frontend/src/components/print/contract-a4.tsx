import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  RAB_CATEGORY_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import type { Contract } from '@/types/contracts'

export function ContractA4({
  contract,
  ownerName,
}: {
  contract: Contract
  ownerName: string
}) {
  const rabItems = [...(contract.quotation.items ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )

  const scopeLines = contract.quotation.scopeOfWork
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const fallbackRows =
    scopeLines.length > 0 ? scopeLines : [contract.quotation.title]

  const rabSum = rabItems.reduce((sum, item) => sum + item.lineTotal, 0)
  const taxRate = contract.quotation.taxRate ?? 11
  const subtotal =
    contract.quotation.subtotal ??
    (rabItems.length > 0
      ? rabSum
      : Math.round(contract.totalValue / (1 + taxRate / 100)))
  const taxAmount =
    contract.quotation.taxAmount ??
    Math.max(contract.totalValue - subtotal, 0)

  return (
    <article className="mx-auto flex min-h-[1040px] w-[794px] shrink-0 flex-col justify-between gap-6 bg-white p-10 text-sm text-slate-900">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4 border-b-2 border-sky-800 pb-5">
          <div>
            <p className="text-xl font-bold tracking-tight text-sky-800">
              PT KARYAOPS TEKNIK NUSANTARA
            </p>
            <p className="text-xs font-semibold text-slate-700">
              MEP &amp; HVAC Engineering Services
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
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
            <p className="mt-1 font-mono text-xs font-bold text-slate-900">
              {contract.contractNumber}
            </p>
            <p className="text-[11px] text-slate-500">
              {formatDate(contract.createdAt)}
            </p>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-lg font-bold tracking-wide text-slate-900 uppercase">
            Perjanjian Kerja Sama Proyek
          </h1>
          <div className="mt-1 flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <span>
              Nomor Referensi Quotation:{' '}
              <strong className="font-mono text-slate-700">
                {contract.quotation.quotationCode}
              </strong>
            </span>
            {contract.quotation.serviceType ? (
              <span
                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  SERVICE_TYPE_BADGES[contract.quotation.serviceType]
                }`}
              >
                {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded border border-slate-200 bg-slate-50 p-4 text-[12px]">
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Pihak Kedua (Klien)
            </p>
            <p className="text-sm font-bold text-slate-900">
              {contract.client.companyName}
            </p>
            <p className="text-slate-600">
              PIC: {contract.client.contactPerson} ({contract.client.phone})
            </p>
            {contract.client.address ? (
              <p className="text-slate-500">{contract.client.address}</p>
            ) : null}
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Jangka Waktu &amp; Nilai Kontrak
            </p>
            <p className="text-sm font-bold tabular-nums text-sky-800">
              {formatCurrency(contract.totalValue)}
            </p>
            <p className="text-slate-500">
              Berlaku sejak {formatDate(contract.createdAt)}
            </p>
          </div>
        </div>

        {rabItems.length > 0 ? (
          <table className="w-full border border-slate-300 text-left text-[11px]">
            <thead className="bg-slate-900 text-[10px] font-semibold text-white uppercase">
              <tr>
                <th className="w-10 border-b border-slate-700 p-2.5">No</th>
                <th className="w-28 border-b border-slate-700 p-2.5">
                  Kategori
                </th>
                <th className="border-b border-slate-700 p-2.5">
                  Uraian Pekerjaan / Material (RAB)
                </th>
                <th className="w-20 border-b border-slate-700 p-2.5 text-right">
                  Vol
                </th>
                <th className="w-28 border-b border-slate-700 p-2.5 text-right">
                  Harga Satuan
                </th>
                <th className="w-32 border-b border-slate-700 p-2.5 text-right">
                  Jumlah (Rp)
                </th>
              </tr>
            </thead>
            <tbody>
              {rabItems.map((item, index) => (
                <tr key={item.id} className="even:bg-slate-50/50">
                  <td className="border-b border-slate-200 p-2.5 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="border-b border-slate-200 p-2.5 font-medium text-slate-700">
                    {RAB_CATEGORY_LABELS[item.category]}
                  </td>
                  <td className="border-b border-slate-200 p-2.5 text-slate-900">
                    {item.description}
                  </td>
                  <td className="border-b border-slate-200 p-2.5 text-right whitespace-nowrap tabular-nums">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="border-b border-slate-200 p-2.5 text-right whitespace-nowrap tabular-nums">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="border-b border-slate-200 p-2.5 text-right font-semibold whitespace-nowrap tabular-nums text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 text-[12px]">
              <tr>
                <td
                  colSpan={5}
                  className="border-t border-slate-300 px-3 py-2 text-right font-medium text-slate-600"
                >
                  Subtotal
                </td>
                <td className="border-t border-slate-300 px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums text-slate-900">
                  {formatCurrency(subtotal)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={5}
                  className="border-t border-slate-200 px-3 py-2 text-right font-medium text-slate-600"
                >
                  PPN ({taxRate}%)
                </td>
                <td className="border-t border-slate-200 px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums text-slate-900">
                  {formatCurrency(taxAmount)}
                </td>
              </tr>
              <tr className="bg-sky-50/80 text-sm font-bold">
                <td
                  colSpan={5}
                  className="border-t border-slate-300 p-3 text-right text-slate-900"
                >
                  Total Nilai Kontrak
                </td>
                <td className="border-t border-slate-300 p-3 text-right whitespace-nowrap tabular-nums text-sky-800">
                  {formatCurrency(contract.totalValue)}
                </td>
              </tr>
            </tfoot>
          </table>
        ) : (
          <table className="w-full border border-slate-300 text-left text-[12px]">
            <thead className="bg-slate-900 text-[10px] font-semibold text-white uppercase">
              <tr>
                <th className="w-12 border-b border-slate-700 p-3">No</th>
                <th className="border-b border-slate-700 p-3">
                  Lingkup Pekerjaan
                </th>
                <th className="w-40 border-b border-slate-700 p-3 text-right">
                  Nilai (Rp)
                </th>
              </tr>
            </thead>
            <tbody>
              {fallbackRows.map((line, index) => (
                <tr key={`${index}-${line.slice(0, 12)}`}>
                  <td className="border-b border-slate-200 p-3 tabular-nums">
                    {index + 1}
                  </td>
                  <td className="border-b border-slate-200 p-3">{line}</td>
                  <td className="border-b border-slate-200 p-3 text-right tabular-nums">
                    {fallbackRows.length === 1
                      ? formatCurrency(subtotal)
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 text-[12px]">
              <tr>
                <td
                  colSpan={2}
                  className="border-t border-slate-300 px-3 py-2 text-right font-medium text-slate-600"
                >
                  Subtotal
                </td>
                <td className="border-t border-slate-300 px-3 py-2 text-right font-semibold tabular-nums text-slate-900">
                  {formatCurrency(subtotal)}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="border-t border-slate-200 px-3 py-2 text-right font-medium text-slate-600"
                >
                  PPN ({taxRate}%)
                </td>
                <td className="border-t border-slate-200 px-3 py-2 text-right font-semibold tabular-nums text-slate-900">
                  {formatCurrency(taxAmount)}
                </td>
              </tr>
              <tr className="bg-sky-50/80 text-sm font-bold">
                <td
                  colSpan={2}
                  className="border-t border-slate-300 p-3 text-right text-slate-900"
                >
                  Total Nilai Kontrak
                </td>
                <td className="border-t border-slate-300 p-3 text-right tabular-nums text-sky-800">
                  {formatCurrency(contract.totalValue)}
                </td>
              </tr>
            </tfoot>
          </table>
        )}

        <div>
          <p className="mb-1 text-[11px] font-semibold text-slate-700">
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
            Disetujui Oleh (PT KaryaOps Teknik Nusantara)
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold text-slate-900">
            {contract.approvedBy?.fullName ?? ownerName} — Owner
          </p>
        </div>
        <div>
          <p className="mb-16 text-slate-500">
            Disetujui Oleh ({contract.client.companyName})
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold text-slate-900">
            {contract.client.contactPerson}
          </p>
        </div>
      </div>
    </article>
  )
}
