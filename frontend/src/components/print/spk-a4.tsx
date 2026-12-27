import { formatCurrency, formatDate } from '@/lib/format'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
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
  const checklistItems = [...(project.checklistItems ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )
  const completedChecklist = checklistItems.filter(
    (item) => item.isChecked,
  ).length

  const logs = hasLogs(project) ? [...project.logs].reverse() : []

  const fallbackRows =
    logs.length > 0
      ? logs.slice(0, 8).map((log) => ({
          tag: formatDate(log.createdAt),
          label: log.notes,
          checked: log.progressPercent >= 100,
          statusText: `${log.progressPercent}%`,
        }))
      : [
          {
            tag: formatDate(project.deadline),
            label: project.title,
            checked: project.status === 'COMPLETED',
            statusText: PROJECT_STATUS_LABELS[project.status],
          },
        ]

  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || '-'

  return (
    <article className="mx-auto flex min-h-[1040px] w-[794px] shrink-0 flex-col justify-between gap-6 bg-white p-10 text-sm text-slate-900">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 border-b-2 border-sky-800 pb-5">
          <div>
            <p className="text-xl font-bold tracking-tight text-sky-800">
              PT KARYAOPS TEKNIK NUSANTARA
            </p>
            <p className="text-xs font-semibold text-slate-700">
              MEP &amp; HVAC Engineering Services — Divisi Operasional Lapangan
            </p>
            <p className="mt-1 text-sm font-bold tracking-wide text-slate-900 uppercase">
              Surat Perintah Kerja (SPK)
            </p>
          </div>
          <div className="text-right">
            <div className="flex flex-wrap justify-end gap-1.5">
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  SERVICE_TYPE_BADGES[project.serviceType]
                }`}
              >
                {SERVICE_TYPE_LABELS[project.serviceType]}
              </span>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  PROJECT_STATUS_BADGES[project.status]
                }`}
              >
                {PROJECT_STATUS_LABELS[project.status]} ({project.progressPercent}%)
              </span>
            </div>
            <p className="mt-1.5 font-mono text-xs font-bold text-slate-900">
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
            <p className="text-slate-600">{location}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Tim Penanggung Jawab
            </p>
            <p className="text-sm font-bold text-slate-900">
              PIC Lapangan: {project.fieldLead?.fullName ?? 'Belum ditentukan'}
            </p>
            <p className="text-slate-600">
              Sales Deal: {project.client.assignedSales.fullName}
            </p>
          </div>
        </div>

        <div className="rounded border border-sky-200 bg-sky-50/60 p-3.5 text-[12px]">
          <p className="text-[10px] font-semibold tracking-wide text-sky-800 uppercase">
            Ringkasan Unit MEP/HVAC &amp; Judul Pekerjaan
          </p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">
            {project.title}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-700">
            Unit / Aset:{' '}
            {project.unitSummary ?? 'Sesuai lingkup teknis kontrak / SPK'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded border border-slate-200 px-3 py-2">
            <p className="text-[10px] font-semibold text-slate-500 uppercase">
              Nilai Kontrak
            </p>
            <p className="text-sm font-bold tabular-nums text-sky-800">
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

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold tracking-wide text-slate-900 uppercase">
              Checklist Inspeksi Teknis
            </p>
            {checklistItems.length > 0 ? (
              <p className="text-[11px] font-semibold tabular-nums text-sky-800">
                Terverifikasi: {completedChecklist}/{checklistItems.length} item
              </p>
            ) : null}
          </div>

          {checklistItems.length > 0 ? (
            <table className="w-full border border-slate-300 text-left text-[11px]">
              <thead className="bg-slate-900 text-[10px] font-semibold text-white uppercase">
                <tr>
                  <th className="w-10 border-b border-slate-700 p-2.5">No</th>
                  <th className="w-28 border-b border-slate-700 p-2.5">
                    Unit Tag
                  </th>
                  <th className="border-b border-slate-700 p-2.5">
                    Item Inspeksi / Pekerjaan Teknis
                  </th>
                  <th className="w-24 border-b border-slate-700 p-2.5 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {checklistItems.map((item, index) => (
                  <tr key={item.id} className="even:bg-slate-50/50">
                    <td className="border-b border-slate-200 p-2.5 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 font-mono text-[10px] font-semibold text-sky-800">
                      {item.unitTag ?? '—'}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 text-slate-900">
                      {item.label}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 text-center">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <span
                          className={`inline-flex size-4 items-center justify-center rounded-[3px] border text-[10px] font-bold ${
                            item.isChecked
                              ? 'border-sky-800 bg-sky-800 text-white'
                              : 'border-slate-400 bg-white text-transparent'
                          }`}
                        >
                          {item.isChecked ? '✓' : '·'}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-700">
                          {item.isChecked ? 'OK' : 'Belum'}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border border-slate-300 text-left text-[12px]">
              <thead className="bg-slate-900 text-[10px] font-semibold text-white uppercase">
                <tr>
                  <th className="w-10 border-b border-slate-700 p-2.5">No</th>
                  <th className="border-b border-slate-700 p-2.5">
                    Tahap Pekerjaan / Inspeksi
                  </th>
                  <th className="w-28 border-b border-slate-700 p-2.5">
                    Target
                  </th>
                  <th className="w-24 border-b border-slate-700 p-2.5 text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {fallbackRows.map((row, index) => (
                  <tr key={`${index}-${row.label.slice(0, 16)}`}>
                    <td className="border-b border-slate-200 p-2.5 tabular-nums">
                      {index + 1}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 text-slate-900">
                      {row.label}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 text-slate-600">
                      {row.tag}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 text-center">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <span
                          className={`inline-flex size-4 items-center justify-center rounded-[3px] border text-[10px] font-bold ${
                            row.checked
                              ? 'border-sky-800 bg-sky-800 text-white'
                              : 'border-slate-400 bg-white text-transparent'
                          }`}
                        >
                          {row.checked ? '✓' : '·'}
                        </span>
                        <span className="text-[10px] font-semibold text-sky-800">
                          {row.statusText}
                        </span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 pt-10 text-center text-[12px]">
        <div>
          <p className="mb-16 text-slate-500">
            Pemberi Perintah Kerja (PT KaryaOps Teknik Nusantara)
          </p>
          <p className="border-t border-slate-400 pt-2 font-semibold text-slate-900">
            {ownerName} — Owner
          </p>
        </div>
        <div>
          <p className="mb-16 text-slate-500">Pelaksana Lapangan</p>
          <p className="border-t border-slate-400 pt-2 font-semibold text-slate-900">
            {project.fieldLead?.fullName ?? 'Belum ditentukan'} — Staf Lapangan
          </p>
        </div>
      </div>
    </article>
  )
}
