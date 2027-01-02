import { formatCurrency, formatDate } from '@/lib/format'
import {
  CONTRACT_STATUS_LABELS,
  RAB_CATEGORY_LABELS,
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

  const directorName = contract.approvedBy?.fullName ?? ownerName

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
              Jl. Andi Pangeran Pettarani No. 88, Makassar • Telp (0411) 889-210
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-xl font-extrabold tracking-tight text-ink-primary">
              KONTRAK KERJA
            </h1>
            <p className="mt-1 font-mono text-xs font-bold text-brand-cyan">
              {contract.contractNumber}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Tanggal: {formatDate(contract.createdAt)}
            </p>
            <p className="mt-0.5 font-mono text-[10px] font-semibold text-ink-muted">
              Ref: {contract.quotation.quotationCode} •{' '}
              {CONTRACT_STATUS_LABELS[contract.status]}
            </p>
          </div>
        </header>

        {/* 2-Column Party Block */}
        <section className="grid grid-cols-2 gap-6 text-xs">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Pihak Pertama (Penyedia Jasa)
            </p>
            <p className="mt-1 font-bold text-ink-primary">
              PT KaryaOps Teknik Nusantara
            </p>
            <p className="mt-0.5 text-ink-secondary">
              {directorName} — Direktur Utama / Owner
            </p>
            <p className="mt-0.5 text-ink-muted">
              Jl. A.P. Pettarani No. 88, Makassar
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Pihak Kedua (Pemberi Tugas)
            </p>
            <p className="mt-1 font-bold text-ink-primary">
              {contract.client.companyName}
            </p>
            <p className="mt-0.5 text-ink-secondary">
              PIC: {contract.client.contactPerson}
              {contract.client.phone ? ` • ${contract.client.phone}` : ''}
            </p>
            {contract.client.address ? (
              <p className="mt-0.5 text-ink-muted">{contract.client.address}</p>
            ) : null}
          </div>
        </section>

        {/* Project Reference Strip */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
          <div>
            <span className="text-ink-muted">Proyek: </span>
            <strong className="text-ink-primary">
              {contract.quotation.title}
            </strong>
          </div>
          {contract.quotation.serviceType ? (
            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
              {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
            </span>
          ) : null}
        </section>

        {/* Structured RAB / BOQ Table */}
        <section>
          <h2 className="mb-2 text-xs font-bold tracking-wider text-ink-muted uppercase">
            Rincian Anggaran Biaya (RAB / BOQ)
          </h2>

          {rabItems.length > 0 ? (
            <table className="w-full border border-slate-200 text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-secondary">
                <tr>
                  <th className="w-10 px-3 py-2 font-bold">No</th>
                  <th className="w-28 px-3 py-2 font-bold">Kategori</th>
                  <th className="px-3 py-2 font-bold">
                    Deskripsi Pekerjaan / Material
                  </th>
                  <th className="w-20 px-3 py-2 text-right font-bold">Qty</th>
                  <th className="w-28 px-3 py-2 text-right font-bold">
                    Harga Satuan
                  </th>
                  <th className="w-32 px-3 py-2 text-right font-bold">
                    Jumlah
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rabItems.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-ink-primary">
                      {RAB_CATEGORY_LABELS[item.category]}
                    </td>
                    <td className="px-3 py-2.5 text-ink-primary">
                      {item.description}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap tabular-nums">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono whitespace-nowrap tabular-nums">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold whitespace-nowrap tabular-nums">
                      {formatCurrency(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border border-slate-200 text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-secondary">
                <tr>
                  <th className="w-12 px-3 py-2 font-bold">No</th>
                  <th className="px-3 py-2 font-bold">Lingkup Pekerjaan</th>
                  <th className="w-36 px-3 py-2 text-right font-bold">
                    Nilai (Rp)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {fallbackRows.map((line, index) => (
                  <tr key={`${index}-${line.slice(0, 12)}`}>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 text-ink-primary">{line}</td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                      {fallbackRows.length === 1
                        ? formatCurrency(subtotal)
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Right-Aligned Summary Totals */}
          <div className="print-avoid-break mt-4 flex flex-col items-end gap-1 text-xs">
            <div className="flex gap-8">
              <span className="text-ink-secondary">Subtotal (DPP)</span>
              <span className="w-36 text-right font-mono font-bold tabular-nums">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex gap-8">
              <span className="text-ink-secondary">PPN {taxRate}%</span>
              <span className="w-36 text-right font-mono font-bold tabular-nums">
                {formatCurrency(taxAmount)}
              </span>
            </div>
            <div className="mt-1 flex gap-8 border-t border-slate-300 pt-2">
              <span className="font-extrabold text-ink-primary">
                Grand Total
              </span>
              <span className="w-36 text-right font-mono text-base font-extrabold text-brand-cyan tabular-nums">
                {formatCurrency(contract.totalValue)}
              </span>
            </div>
          </div>
        </section>

        {/* Terms & Conditions */}
        <section className="print-avoid-break border-t border-slate-200 pt-4 text-xs leading-relaxed text-ink-secondary">
          <p className="mb-1 font-bold text-ink-primary">
            Klausul &amp; Syarat Pembayaran MEP/HVAC:
          </p>
          <p className="whitespace-pre-line">{contract.termsAndCond}</p>
        </section>
      </div>

      {/* Dual Signature Block */}
      <footer className="print-avoid-break grid grid-cols-2 gap-10 pt-8 text-center text-xs">
        <div>
          <p className="font-bold text-ink-primary">Pihak Pertama</p>
          <p className="text-ink-muted">Direktur PT KaryaOps Teknik Nusantara</p>
          <div className="h-20" />
          <p className="inline-block border-t border-slate-300 px-8 pt-1 font-bold text-ink-primary">
            {directorName}
          </p>
        </div>
        <div>
          <p className="font-bold text-ink-primary">Pihak Kedua</p>
          <p className="text-ink-muted">
            Perwakilan {contract.client.companyName}
          </p>
          <div className="h-20" />
          <p className="inline-block border-t border-slate-300 px-8 pt-1 font-bold text-ink-primary">
            {contract.client.contactPerson}
          </p>
        </div>
      </footer>
    </article>
  )
}
