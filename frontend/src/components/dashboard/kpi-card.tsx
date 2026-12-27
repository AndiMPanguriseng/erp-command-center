import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
  indigo: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
  teal: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
  slate: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
} as const

export type KpiTone = keyof typeof TONES

export function KpiCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'sky',
  isLoading = false,
  negative = false,
}: {
  title: string
  value: string
  hint?: string
  icon: LucideIcon
  tone?: KpiTone
  isLoading?: boolean
  negative?: boolean
}) {
  return (
    <Card className="border border-slate-200/90 bg-white shadow-sm">
      <CardContent className="flex flex-col gap-3 py-1">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {title}
          </h2>
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-lg',
              TONES[tone],
            )}
          >
            <Icon className="size-4" />
          </span>
        </div>

        {isLoading ? (
          <div className="h-8 w-32 animate-pulse rounded bg-slate-100" />
        ) : (
          <p
            className={cn(
              'text-2xl font-bold tabular-nums tracking-tight',
              negative ? 'text-rose-600' : 'text-slate-900',
            )}
          >
            {value}
          </p>
        )}

        {hint ? (
          <p className="text-[11px] font-medium text-slate-500">{hint}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}
