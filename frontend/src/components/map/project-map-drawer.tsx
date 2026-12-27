import {
  ArrowRight,
  ClipboardCheck,
  ImageIcon,
  MapPin,
  UserRound,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { Button } from '@/components/ui/button'
import { useSignedAttachmentUrls } from '@/hooks/use-attachments'
import { formatCurrency } from '@/lib/format'
import { isStoragePath } from '@/lib/storage-path'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PIN_COLOR_BADGES,
  PIN_COLOR_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { MapProject } from '@/types/map'

function initial(name: string | null): string {
  if (!name) {
    return '?'
  }
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function ProjectMapDrawerContent({
  project,
  onClose,
  onViewPhoto,
}: {
  project: MapProject
  onClose: () => void
  onViewPhoto: (project: MapProject) => void
}) {
  const signedUrls = useSignedAttachmentUrls([project.latestPhotoUrl])
  const latestPhotoUrl = isStoragePath(project.latestPhotoUrl)
    ? (signedUrls[project.latestPhotoUrl] ?? null)
    : null

  const location =
    [project.locationAddress, project.city, project.province]
      .filter(Boolean)
      .join(', ') || 'Lokasi belum diisi'

  const checklist = project.checklistSummary

  return (
    <div className="flex h-full min-h-0 flex-col justify-between">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-sky-700">
                {project.projectCode}
              </span>
              {project.serviceType ? (
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    SERVICE_TYPE_BADGES[project.serviceType],
                  )}
                >
                  {SERVICE_TYPE_LABELS[project.serviceType]}
                </span>
              ) : null}
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  PIN_COLOR_BADGES[project.pinColor],
                )}
              >
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    project.pinColor === 'GREEN'
                      ? 'bg-emerald-500'
                      : project.pinColor === 'AMBER'
                        ? 'bg-amber-500'
                        : 'bg-rose-600',
                  )}
                />
                {PIN_COLOR_LABELS[project.pinColor]}
              </span>
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {project.title}
            </h2>
            <p className="text-xs text-slate-500">{project.clientName}</p>
            {project.unitSummary ? (
              <p className="flex items-start gap-1.5 rounded-lg border border-sky-200/80 bg-sky-50/60 px-2.5 py-1.5 text-[11px] font-medium text-sky-900">
                <Wrench className="mt-0.5 size-3.5 shrink-0 text-sky-700" />
                <span>{project.unitSummary}</span>
              </p>
            ) : null}
            <p className="flex items-start gap-1 text-[11px] text-slate-500">
              <MapPin className="mt-0.5 size-3 shrink-0" />
              {location}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Tutup detail proyek"
            onClick={onClose}
            className="shrink-0"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-sky-700 ring-1 ring-slate-200">
              {initial(project.salesName)}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                <Users className="size-3" /> Sales
              </p>
              <p className="truncate text-xs font-semibold text-slate-800">
                {project.salesName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-emerald-600 ring-1 ring-slate-200">
              {initial(project.fieldLeadName)}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                <UserRound className="size-3" /> PIC Lapangan
              </p>
              <p className="truncate text-xs font-semibold text-slate-800">
                {project.fieldLeadName ?? 'Belum ditugaskan'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Progres Lapangan
              </span>
              <span className="text-sm font-bold tabular-nums text-sky-700">
                {project.progressPercent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-700"
                style={{ width: `${Math.min(100, Math.max(0, project.progressPercent))}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Update terbaru PIC lapangan</span>
              {checklist && checklist.total > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-700">
                  <ClipboardCheck className="size-3 text-sky-700" />
                  {checklist.completed}/{checklist.total} item
                </span>
              ) : null}
            </div>
          </div>

          {latestPhotoUrl ? (
            <button
              type="button"
              onClick={() => onViewPhoto(project)}
              className="group relative shrink-0 overflow-hidden rounded-lg border border-slate-200"
              aria-label="Lihat foto lapangan"
            >
              <img
                src={latestPhotoUrl}
                alt={`Foto lapangan ${project.projectCode}`}
                className="h-16 w-20 object-cover transition-transform group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors group-hover:bg-slate-900/30">
                <ImageIcon className="size-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
            </button>
          ) : (
            <div className="flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-slate-400">
              <ImageIcon className="size-4" />
              <span className="text-[10px]">Belum ada</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="mb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Kontrol Anggaran &amp; Burn-Rate
          </p>
          <BudgetAbsorptionBar
            estimatedCost={project.estimatedCost}
            approvedExpenses={project.approvedExpenses}
            progressPercent={project.progressPercent}
          />
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-700">
              Estimasi vs Profit Riil
            </h3>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
                INVOICE_STATUS_BADGES[project.paymentStatus],
              )}
            >
              {INVOICE_STATUS_LABELS[project.paymentStatus]}
            </span>
          </div>

          <p className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-500">
            Profit Riil = Nilai Kontrak − Biaya Disetujui
          </p>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Nilai Kontrak</span>
              <span className="font-semibold tabular-nums text-slate-900">
                {formatCurrency(project.contractValue)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Biaya Disetujui</span>
              <span className="font-semibold tabular-nums text-slate-900">
                {formatCurrency(project.approvedExpenses)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="text-xs font-semibold text-slate-700">
                Profit Riil
              </span>
              <span
                className={cn(
                  'text-sm font-bold tabular-nums',
                  project.realNetProfit < 0
                    ? 'text-rose-600'
                    : 'text-emerald-600',
                )}
              >
                {formatCurrency(project.realNetProfit)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white p-4">
        <Button
          className="w-full gap-2 bg-sky-700 text-white hover:bg-sky-800"
          render={<Link to={`/projects/${project.id}`} />}
        >
          Lihat Detail Proyek
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
