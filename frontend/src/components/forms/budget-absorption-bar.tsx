import { AlertTriangle } from 'lucide-react'
import { formatCompactCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

export function BudgetAbsorptionBar({
  estimatedCost,
  approvedExpenses,
  progressPercent,
  compact = false,
  className,
}: {
  estimatedCost: number
  approvedExpenses: number
  progressPercent?: number
  compact?: boolean
  className?: string
}) {
  const absorption =
    estimatedCost > 0
      ? Math.round((approvedExpenses / estimatedCost) * 100)
      : approvedExpenses > 0
        ? 100
        : 0

  const isOver = absorption > 100
  const isWarning = !isOver && absorption >= 80
  const isAheadOfProgress =
    progressPercent !== undefined && absorption > progressPercent + 20

  const barColor = isOver
    ? 'bg-sem-danger'
    : isWarning
      ? 'bg-sem-warning'
      : 'bg-sem-success'

  const textTone = isOver
    ? 'text-sem-danger'
    : isWarning
      ? 'text-amber-800'
      : 'text-sem-success'

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-ink-secondary">
          Serapan Biaya{' '}
          {!compact && estimatedCost > 0
            ? `(${formatCompactCurrency(approvedExpenses)} / ${formatCompactCurrency(estimatedCost)})`
            : ''}
        </span>
        <span className={cn('font-mono font-bold tabular-nums', textTone)}>
          {absorption}%
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={cn('h-full rounded-full transition-all', barColor)}
          style={{ width: `${Math.min(100, Math.max(0, absorption))}%` }}
        />
      </div>

      {progressPercent !== undefined ? (
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-medium text-ink-muted">Progres Fisik Lapangan</span>
          <span className="font-mono font-bold tabular-nums text-brand-cyan">
            {progressPercent}%
          </span>
        </div>
      ) : null}

      {progressPercent !== undefined ? (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
          <div
            className="brand-grad h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
          />
        </div>
      ) : null}

      {(isOver || isWarning || isAheadOfProgress) && !compact ? (
        <div
          className={cn(
            'mt-0.5 flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-[11px] font-semibold',
            isOver
              ? 'border-rose-200 bg-rose-50/90 text-rose-800'
              : 'border-amber-200 bg-amber-50/90 text-amber-900',
          )}
        >
          <AlertTriangle className="size-3.5 shrink-0" />
          <span>
            {isOver
              ? 'Over budget: realisasi biaya melewati estimasi SPK'
              : isAheadOfProgress
                ? 'Burn-rate tinggi: serapan biaya melampaui progres fisik'
                : 'Mendekati batas anggaran (≥ 80% estimasi)'}
          </span>
        </div>
      ) : null}
    </div>
  )
}
