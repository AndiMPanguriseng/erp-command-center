import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  slate: 'bg-slate-100 text-slate-600',
  rose: 'bg-rose-50 text-rose-600',
} as const

export type KpiTone = keyof typeof TONES

export function KpiCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'indigo',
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
    <Card className="border border-slate-200 shadow-sm">
      <CardContent className="flex flex-col gap-3 py-1">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xs font-semibold text-slate-500">{title}</h2>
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
          <p className="text-[11px] font-medium text-slate-400">{hint}</p>
        ) : null}
      </CardContent>
    </Card>
  )
}
