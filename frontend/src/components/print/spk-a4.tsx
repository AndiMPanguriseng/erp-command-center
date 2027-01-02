import { formatDate } from '@/lib/format'
import { PROJECT_STATUS_LABELS, SERVICE_TYPE_LABELS } from '@/lib/status'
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
              Jl. Andi Pangeran Pettarani No. 88, Makassar • Divisi Operasional
              Lapangan
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-lg font-extrabold tracking-tight text-ink-primary">
              SURAT PERINTAH KERJA (SPK)
            </h1>
            <p className="mt-1 font-mono text-xs font-bold text-brand-cyan uppercase">
              {project.projectCode} • {SERVICE_TYPE_LABELS[project.serviceType]}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-ink-muted">
              Status: {PROJECT_STATUS_LABELS[project.status]} (
              {project.progressPercent}%)
            </p>
          </div>
        </header>

        {/* Project & Unit Info Box */}
        <section className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-slate-200 p-4 text-xs">
          <div>
            <span className="text-ink-muted">Klien: </span>
            <strong className="text-ink-primary">
              {project.client.companyName}
            </strong>
          </div>
          <div>
            <span className="text-ink-muted">PIC Teknisi: </span>
            <strong className="text-ink-primary">
              {project.fieldLead?.fullName ?? 'Belum ditentukan'}
            </strong>
          </div>
          <div>
            <span className="text-ink-muted">Lokasi: </span>
            <strong className="text-ink-primary">{location}</strong>
          </div>
          <div>
            <span className="text-ink-muted">Deadline: </span>
            <strong className="font-mono text-ink-primary">
              {formatDate(project.deadline)}
            </strong>
          </div>
          <div>
            <span className="text-ink-muted">Referensi Kontrak: </span>
            <strong className="font-mono text-ink-primary">
              {project.contract?.contractNumber ?? 'Repeat Order / Retainer'}
            </strong>
          </div>
          <div>
            <span className="text-ink-muted">PIC Gedung: </span>
            <strong className="text-ink-primary">
              {project.client.contactPerson}
              {project.client.phone ? ` (${project.client.phone})` : ''}
            </strong>
          </div>
          <div className="col-span-2 border-t border-slate-100 pt-2">
            <span className="text-ink-muted">Pekerjaan: </span>
            <strong className="text-ink-primary">{project.title}</strong>
          </div>
          <div className="col-span-2">
            <span className="text-ink-muted">Ringkasan Unit: </span>
            <strong className="text-ink-primary">
              {project.unitSummary ?? 'Sesuai lingkup teknis kontrak / SPK'}
            </strong>
          </div>
        </section>

        {/* Technical MEP/HVAC Checklist Table */}
        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Daftar Checklist Inspeksi &amp; Pengujian Teknis MEP/HVAC
            </h2>
            {checklistItems.length > 0 ? (
              <span className="font-mono text-[11px] font-bold text-brand-cyan tabular-nums">
                Terverifikasi: {completedChecklist}/{checklistItems.length} item
              </span>
            ) : null}
          </div>

          {checklistItems.length > 0 ? (
            <table className="w-full border border-slate-200 text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-secondary">
                <tr>
                  <th className="w-10 px-3 py-2 font-bold">No</th>
                  <th className="w-28 px-3 py-2 font-bold">Tag Unit</th>
                  <th className="px-3 py-2 font-bold">
                    Item Pekerjaan / Parameter Uji
                  </th>
                  <th className="w-20 px-3 py-2 text-center font-bold">
                    Status
                  </th>
                  <th className="w-36 px-3 py-2 font-bold">Catatan Teknisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {checklistItems.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-ink-primary">
                      {item.unitTag ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-ink-primary">
                      {item.label}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-ink-primary">
                      {item.isChecked ? '[✓]' : '[ ]'}
                    </td>
                    <td className="px-3 py-2.5 text-ink-secondary">
                      {item.isChecked && item.checkedAt
                        ? `OK • ${formatDate(item.checkedAt)}`
                        : item.isChecked
                          ? 'Terverifikasi'
                          : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border border-slate-200 text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-secondary">
                <tr>
                  <th className="w-10 px-3 py-2 font-bold">No</th>
                  <th className="w-28 px-3 py-2 font-bold">Tanggal</th>
                  <th className="px-3 py-2 font-bold">
                    Tahap Pekerjaan / Log Lapangan
                  </th>
                  <th className="w-20 px-3 py-2 text-center font-bold">
                    Status
                  </th>
                  <th className="w-28 px-3 py-2 font-bold">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {fallbackRows.map((row, index) => (
                  <tr key={`${index}-${row.label.slice(0, 16)}`}>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-ink-secondary">
                      {row.tag}
                    </td>
                    <td className="px-3 py-2.5 text-ink-primary">
                      {row.label}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono font-bold text-ink-primary">
                      {row.checked ? '[✓]' : '[ ]'}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-brand-cyan">
                      {row.statusText}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      {/* 3-Column Signature Block */}
      <footer className="print-avoid-break grid grid-cols-3 gap-6 pt-10 text-center text-xs">
        <div>
          <p className="font-bold text-ink-primary">Disetujui (Owner)</p>
          <div className="h-16" />
          <p className="border-t border-slate-300 pt-1 font-semibold text-ink-primary">
            {ownerName}
          </p>
        </div>
        <div>
          <p className="font-bold text-ink-primary">Pelaksana (Teknisi)</p>
          <div className="h-16" />
          <p className="border-t border-slate-300 pt-1 font-semibold text-ink-primary">
            {project.fieldLead?.fullName ?? 'Teknisi Lapangan'}
          </p>
        </div>
        <div>
          <p className="font-bold text-ink-primary">Mengetahui (PIC Gedung)</p>
          <div className="h-16" />
          <p className="border-t border-slate-300 pt-1 font-semibold text-ink-primary">
            {project.client.contactPerson}
          </p>
        </div>
      </footer>
    </article>
  )
}
