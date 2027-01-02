import { MapPin } from 'lucide-react'
import { formatCurrency, formatRelativeTime } from '@/lib/format'
import {
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ProjectSummary } from '@/types/projects'

export function SpkApprovalCard({
  project,
  isSelected,
  onSelect,
}: {
  project: ProjectSummary
  isSelected: boolean
  onSelect: () => void
}) {
  const location =
    [project.city, project.province].filter(Boolean).join(', ') || '-'

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'bento-glass flex w-full flex-col gap-3 rounded-3xl p-5 text-left transition-all',
        isSelected
          ? 'border-l-4 border-l-brand-cyan bg-white/92 ring-1 ring-sky-200/80'
          : 'hover:bg-white/88',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'font-mono text-xs font-bold',
              isSelected ? 'text-brand-cyan' : 'text-ink-secondary',
            )}
          >
            {project.projectCode}
          </span>
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 text-[10px] font-bold',
              SERVICE_TYPE_BADGES[project.serviceType],
            )}
          >
            {SERVICE_TYPE_LABELS[project.serviceType]}
          </span>
        </div>
        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
            PROJECT_STATUS_BADGES[project.status],
          )}
        >
          {project.status === 'PENDING_APPROVAL'
            ? 'Menunggu Approval'
            : PROJECT_STATUS_LABELS[project.status]}
        </span>
      </div>

      <div className="min-w-0">
        <h2 className="truncate text-base font-extrabold text-ink-primary">
          {project.client.companyName}
        </h2>
        <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
          {project.title}
        </p>
        <p className="mt-1 flex items-center gap-1 truncate text-[11px] font-medium text-ink-muted">
          <MapPin className="size-3 shrink-0 text-brand-cyan/70" />
          <span className="truncate">{location}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
        <span className="font-mono text-base font-extrabold tabular-nums text-ink-primary">
          {formatCurrency(project.contractValue)}
        </span>
        <span className="text-[11px] font-medium text-ink-muted">
          {project.client.assignedSales.fullName} •{' '}
          {formatRelativeTime(project.createdAt)}
        </span>
      </div>
    </button>
  )
}
