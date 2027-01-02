import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import type { AgingBucketKey, AgingBucketSummary } from '@/lib/finance'
import { cn } from '@/lib/utils'

const BUCKET_CARD_STYLES: Record<
  AgingBucketKey,
  {
    accent: string
    labelTone: string
    valueTone: string
    compactSurface: string
    compactLabel: string
    compactValue: string
  }
> = {
  CURRENT: {
    accent: '',
    labelTone: 'text-ink-secondary',
    valueTone: 'text-brand-cyan',
    compactSurface: 'border-slate-200/80 bg-white/80',
    compactLabel: 'text-ink-muted',
    compactValue: 'text-ink-primary',
  },
  D1_30: {
    accent: 'border-l-4 border-l-sem-warning',
    labelTone: 'text-amber-900',
    valueTone: 'text-amber-900',
    compactSurface: 'border-amber-200/80 bg-amber-50/80',
    compactLabel: 'text-amber-800',
    compactValue: 'text-amber-900',
  },
  D31_60: {
    accent: 'border-l-4 border-l-orange-500',
    labelTone: 'text-orange-900',
    valueTone: 'text-orange-900',
    compactSurface: 'border-orange-200/80 bg-orange-50/80',
    compactLabel: 'text-orange-800',
    compactValue: 'text-orange-900',
  },
  D60_PLUS: {
    accent: 'border-l-4 border-l-sem-danger',
    labelTone: 'text-rose-900',
    valueTone: 'text-sem-danger',
    compactSurface: 'border-rose-200/80 bg-rose-50/80',
    compactLabel: 'text-rose-800',
    compactValue: 'text-rose-900',
  },
}

export function AgingBuckets({
  buckets,
  isLoading = false,
  selectedKey = null,
  onSelect,
  compact = false,
}: {
  buckets: AgingBucketSummary[]
  isLoading?: boolean
  selectedKey?: AgingBucketKey | null
  onSelect?: (key: AgingBucketKey | null) => void
  compact?: boolean
}) {
  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {buckets.map((bucket) => {
          const style = BUCKET_CARD_STYLES[bucket.key]
          return (
            <div
              key={bucket.key}
              className={cn(
                'rounded-2xl border p-2.5 transition-colors',
                style.compactSurface,
              )}
            >
              <p className={cn('text-[10px] font-semibold', style.compactLabel)}>
                {bucket.label}
              </p>
              {isLoading ? (
                <div className="mt-1 h-4 w-16 animate-pulse rounded bg-slate-200/70" />
              ) : (
                <>
                  <p
                    className={cn(
                      'mt-0.5 font-mono text-xs font-bold tabular-nums',
                      style.compactValue,
                    )}
                    title={formatCurrency(bucket.total)}
                  >
                    {formatCompactCurrency(bucket.total)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-ink-muted">
                    {bucket.count} invoice
                  </p>
                </>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {buckets.map((bucket) => {
        const isSelected = selectedKey === bucket.key
        const style = BUCKET_CARD_STYLES[bucket.key]
        const cardClass = cn(
          'bento-glass flex flex-col gap-1.5 rounded-3xl p-5 text-left transition-all',
          style.accent,
        )

        const content = (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className={cn('text-xs font-semibold', style.labelTone)}>
                {bucket.label}
              </p>
              <span
                className={cn(
                  'inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums',
                  bucket.badgeClass,
                )}
              >
                {bucket.count} INV
              </span>
            </div>
            {isLoading ? (
              <>
                <div className="mt-1 h-7 w-32 animate-pulse rounded-xl bg-white/80" />
                <div className="h-3 w-24 animate-pulse rounded bg-white/70" />
              </>
            ) : (
              <>
                <p
                  className={cn(
                    'mt-1 font-mono text-xl font-extrabold tracking-tight tabular-nums',
                    style.valueTone,
                  )}
                >
                  {formatCurrency(bucket.total)}
                </p>
                <p className="text-[11px] font-medium text-ink-muted">
                  {bucket.hint}
                </p>
              </>
            )}
          </>
        )

        if (onSelect) {
          return (
            <button
              key={bucket.key}
              type="button"
              onClick={() => onSelect(isSelected ? null : bucket.key)}
              className={cn(
                cardClass,
                'cursor-pointer hover:-translate-y-0.5 hover:bg-white/90',
                isSelected && 'bg-white/95 ring-2 ring-brand-cyan/45',
              )}
            >
              {content}
            </button>
          )
        }

        return (
          <div key={bucket.key} className={cardClass}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
