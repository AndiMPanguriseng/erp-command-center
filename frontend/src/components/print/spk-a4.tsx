import { formatCurrency, formatDate } from '@/lib/format'
import { PROJECT_STATUS_BADGES, PROJECT_STATUS_LABELS } from '@/lib/status'
import type { ProjectDetail, ProjectSummary } from '@/types/projects'

function hasLogs(
  project: ProjectSummary | ProjectDetail,
): project is ProjectDetail {
  return 'logs' in project && Array.isArray(project.logs)
}

export function SpkA4({
  project,
  ownerName,
}: {
  project: ProjectSummary | ProjectDetail
  ownerName: string
}) {
  const logs = hasLogs(project) ? [...project.logs].reverse() : []

  const rows =
    logs.length > 0
      ? logs.slice(0, 8).map((log) => ({
          name: log.notes,
          target: formatDate(log.createdAt),
          status: `${log.progressPercent}%`,
          tone: 'text-indigo-600',
        }))
      : [
          {
            name: project.title,
            target: formatDate(project.deadline),
            status: PROJECT_STATUS_LABELS[project.status],
            tone: 'text-slate-500',
          },
        ]

  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  return (
    <article className="mx-auto flex min-h-[1040px] w-[794px] shrink-0 flex-col justify-between gap-6 bg-white p-10 text-sm text-slate-900">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4 border-b-2 border-indigo-600 pb-5">
          <div>
            <p className="text-xl font-bold text-indigo-600">
              SURAT PERINTAH KERJA (SPK)
            </p>
            <p className="text-[11px] text-slate-500">
              PT KaryaOps Indonesia • Divisi Operasional Lapangan
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                PROJECT_STATUS_BADGES[project.status]
              }`}
            >
              {PROJECT_STATUS_LABELS[project.status]} ({project.progressPercent}%)
            </span>
            <p className="mt-1 font-mono text-xs font-bold">
              {project.projectCode}
            </p>
            <p className="text-[11px] text-slate-500">
              Tenggat: {formatDate(project.deadline)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded border border-slate-200 bg-slate-50 p-4 text-[12px]">
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Klien &amp; Lokasi Pekerjaan
            </p>
            <p className="text-sm font-bold text-slate-900">
              {project.client.companyName}
            </p>
            <p className="text-slate-500">{location}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Tim Penanggung Jawab
            </p>
            <p className="text-sm font-bold text-slate-900">
              PIC Lapangan: {project.fieldLead?.fullName ?? 'Belum ditentukan'}
            </p>
            <p className="text-slate-500">
              Sales Deal: {project.client.assignedSales.fullName}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded border border-slate-200 px-3 py-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">
              Nilai Kontrak
            </p>
            <p className="text-sm font-bold tabular-nums text-indigo-600">
              {formatCurrency(project.contractValue)}
            </p>
          </div>
          <div className="rounded border border-slate-200 px-3 py-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">
              Estimasi Biaya
            </p>
            <p className="text-sm font-bold tabular-nums text-slate-900">
              {formatCurrency(project.estimatedCost)}
            </p>
          </div>
          <div className="rounded border border-slate-200 px-3 py-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">
              Referensi Kontrak
            </p>
            <p className="font-mono text-xs font-bold text-slate-900">
              {project.contract?.contractNumber ?? 'Repeat Order / Retainer'}
            </p>
          </div>
        </div>

        <table className="w-full border border-slate-300 text-left text-[12px]">
          <thead className="bg-slate-100 text-[10px] font-semibold uppercase">
            <tr>
              <th className="border-b border-slate-300 p-3">Tahap Pekerjaan</th>
              <th className="border-b border-slate-300 p-3">Target</th>
              <th className="border-b border-slate-300 p-3 text-right">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={`${index}-${row.name.slice(0, 16)}`}>
                <td className="border-b border-slate-200 p-3">{row.name}</td>
                <td className="border-b border-slate-200 p-3">{row.target}</td>
                <td
                  className={`border-b border-slate-200 p-3 text-right font-semibold ${row.tone}`}
                >
                  {row.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[12px]">
        <div>
          <p className="mb-16 text-slate-500">Pemberi Perintah Kerja</p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {ownerName} — Owner
          </p>
        </div>
        <div>
          <p className="mb-16 text-slate-500">Pelaksana Lapangan</p>
          <p className="border-t border-slate-400 pt-2 font-semibold">
            {project.fieldLead?.fullName ?? 'Belum ditentukan'} — Staf Lapangan
          </p>
        </div>
      </div>
    </article>
  )
}
