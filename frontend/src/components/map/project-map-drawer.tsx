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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-bold text-brand-cyan">
              {project.projectCode}
            </span>
            {project.serviceType ? (
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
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
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Tutup detail proyek"
            onClick={onClose}
            className="shrink-0 rounded-full text-ink-muted hover:bg-slate-100 hover:text-ink-primary"
          >
            <X className="size-4" />
          </Button>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg leading-snug font-extrabold tracking-tight text-ink-primary">
            {project.title}
          </h2>
          {project.unitSummary ? (
            <p className="flex items-start gap-1.5 rounded-2xl border border-sky-200/80 bg-sky-50/75 px-3 py-2 text-xs font-medium text-sky-900">
              <Wrench className="mt-0.5 size-3.5 shrink-0 text-brand-cyan" />
              <span>{project.unitSummary}</span>
            </p>
          ) : null}
          <p className="flex items-start gap-1.5 text-xs text-ink-muted">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-cyan" />
            <span>{location}</span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 bg-white/75 p-3 text-xs">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-ink-muted">Klien</p>
            <p className="mt-0.5 truncate font-bold text-ink-primary">
              {project.clientName}
            </p>
          </div>
          <div className="min-w-0 border-l border-slate-200/70 pl-2">
            <p className="flex items-center gap-1 text-[10px] font-semibold text-ink-muted">
              <Users className="size-3" /> Sales
            </p>
            <p className="mt-0.5 truncate font-bold text-ink-primary">
              {project.salesName}
            </p>
          </div>
          <div className="min-w-0 border-l border-slate-200/70 pl-2">
            <p className="flex items-center gap-1 text-[10px] font-semibold text-ink-muted">
              <UserRound className="size-3" /> PIC Lapangan
            </p>
            <p className="mt-0.5 truncate font-bold text-ink-primary">
              {project.fieldLeadName ?? 'Belum ada'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-ink-primary">
                Progres Fisik{' '}
                <span className="font-mono font-bold text-brand-cyan tabular-nums">
                  {project.progressPercent}%
                </span>
              </span>
              {checklist && checklist.total > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50/90 px-2 py-0.5 font-mono text-[11px] font-bold text-brand-cyan tabular-nums">
                  <ClipboardCheck className="size-3" />
                  MEP {checklist.completed}/{checklist.total}
                </span>
              ) : null}
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="brand-grad h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, project.progressPercent))}%`,
                }}
              />
            </div>
          </div>

          <div className="border-t border-slate-200/70 pt-3">
            <BudgetAbsorptionBar
              estimatedCost={project.estimatedCost}
              approvedExpenses={project.approvedExpenses}
              progressPercent={project.progressPercent}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
            <div className="flex items-center gap-2.5">
              <span className="brand-grad flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-xs">
                {initial(project.fieldLeadName ?? project.salesName)}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-ink-primary">
                  Dokumentasi Lapangan
                </p>
                <p className="text-[11px] text-ink-muted">
                  {latestPhotoUrl
                    ? 'Klik foto untuk perbesar'
                    : 'Belum ada foto progres terbaru'}
                </p>
              </div>
            </div>

            {latestPhotoUrl ? (
              <button
                type="button"
                onClick={() => onViewPhoto(project)}
                className="group relative shrink-0 overflow-hidden rounded-xl border-2 border-white shadow-sm"
                aria-label="Lihat foto lapangan"
              >
                <img
                  src={latestPhotoUrl}
                  alt={`Foto lapangan ${project.projectCode}`}
                  className="h-12 w-16 object-cover transition-transform group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors group-hover:bg-slate-900/35">
                  <ImageIcon className="size-4 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                </span>
              </button>
            ) : (
              <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 text-ink-muted">
                <ImageIcon className="size-3.5" />
                <span className="text-[9px] font-semibold">Kosong</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-3">
            <p className="text-[11px] font-medium text-ink-muted">
              Nilai Kontrak
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-ink-primary tabular-nums">
              {formatCurrency(project.contractValue)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-3">
            <p className="text-[11px] font-medium text-ink-muted">Profit Riil</p>
            <p
              className={cn(
                'mt-0.5 font-mono text-sm font-bold tabular-nums',
                project.realNetProfit < 0
                  ? 'text-sem-danger'
                  : 'text-sem-success',
              )}
            >
              {formatCurrency(project.realNetProfit)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-3">
            <p className="text-[11px] font-medium text-ink-muted">
              Biaya Disetujui
            </p>
            <p className="mt-0.5 font-mono text-sm font-bold text-ink-primary tabular-nums">
              {formatCurrency(project.approvedExpenses)}
            </p>
          </div>
          <div
            className={cn(
              'rounded-2xl border p-3',
              INVOICE_STATUS_BADGES[project.paymentStatus],
            )}
          >
            <p className="text-[11px] font-medium opacity-85">Status Tagihan</p>
            <p className="mt-0.5 text-xs font-bold">
              {INVOICE_STATUS_LABELS[project.paymentStatus]}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200/70 bg-white/70 p-4 backdrop-blur-md">
        <Button
          className="brand-grad h-11 w-full gap-2 rounded-full text-xs font-bold text-white shadow-cta"
          render={<Link to={`/projects/${project.id}`} />}
        >
          Buka Detail Proyek Lengkap
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
