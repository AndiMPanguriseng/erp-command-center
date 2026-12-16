import { MapPin } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { PROJECT_STATUS_BADGES, PROJECT_STATUS_LABELS } from '@/lib/status'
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
        'flex w-full flex-col gap-2 rounded-xl border bg-white p-3 text-left transition-colors',
        isSelected
          ? 'border-indigo-300 bg-indigo-50/50 ring-1 ring-indigo-200'
          : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-indigo-600">
          {project.projectCode}
        </span>
        <span
          className={cn(
            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
            PROJECT_STATUS_BADGES[project.status],
          )}
        >
          {PROJECT_STATUS_LABELS[project.status]}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-semibold text-slate-900">
            {project.client.companyName}
          </span>
          <span className="flex items-center gap-1 truncate text-[11px] text-slate-500">
            <MapPin className="size-3 shrink-0 text-slate-400" />
            {location}
          </span>
        </div>
        <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
          {formatCurrency(project.contractValue)}
        </span>
      </div>
    </button>
  )
}
