import { formatCurrency } from '@/lib/format'
import type { AgingBucketKey, AgingBucketSummary } from '@/lib/finance'
import { cn } from '@/lib/utils'

export function AgingBuckets({
  buckets,
  isLoading = false,
  selectedKey = null,
  onSelect,
}: {
  buckets: AgingBucketSummary[]
  isLoading?: boolean
  selectedKey?: AgingBucketKey | null
  onSelect?: (key: AgingBucketKey | null) => void
}) {
  const baseClass =
    'flex flex-col gap-2 rounded-xl border bg-white p-4 text-left shadow-sm'

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {buckets.map((bucket) => {
        const isSelected = selectedKey === bucket.key
        const content = (
          <>
            <span
              className={cn(
                'inline-flex w-fit rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                bucket.badgeClass,
              )}
            >
              {bucket.label}
            </span>
            {isLoading ? (
              <>
                <div className="h-7 w-28 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
              </>
            ) : (
              <>
                <p className="text-xl font-bold tabular-nums tracking-tight text-slate-900">
                  {formatCurrency(bucket.total)}
                </p>
                <p className="text-[11px] font-medium text-slate-400">
                  {bucket.count} invoice • {bucket.hint}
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
                baseClass,
                'transition-colors hover:border-indigo-200 hover:bg-indigo-50/30',
                isSelected
                  ? 'border-indigo-300 ring-2 ring-indigo-200'
                  : 'border-slate-200',
              )}
            >
              {content}
            </button>
          )
        }

        return (
          <div key={bucket.key} className={cn(baseClass, 'border-slate-200')}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
