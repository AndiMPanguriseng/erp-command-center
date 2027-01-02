import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const TONES = {
  sky: 'bg-sky-100/90 text-brand-cyan border border-sky-200/80',
  indigo: 'bg-sky-100/90 text-brand-cyan border border-sky-200/80',
  teal: 'bg-teal-100/90 text-teal-800 border border-teal-200/80',
  emerald: 'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80',
  amber: 'bg-amber-100/90 text-amber-900 border border-amber-200/80',
  slate: 'bg-slate-100/90 text-ink-secondary border border-slate-200/80',
  rose: 'bg-rose-100/90 text-rose-800 border border-rose-200/80',
} as const

const BADGE_TONES = {
  emerald: 'border-emerald-200 bg-emerald-100/90 text-emerald-800',
  amber: 'border-amber-200 bg-amber-100/90 text-amber-900',
  sky: 'border-sky-200 bg-sky-100/90 text-sky-900',
  rose: 'border-rose-200 bg-rose-100/90 text-rose-800',
  slate: 'border-slate-200 bg-slate-100/90 text-ink-secondary',
} as const

export type KpiTone = keyof typeof TONES
export type KpiBadgeTone = keyof typeof BADGE_TONES

export function KpiCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'sky',
  isLoading = false,
  negative = false,
  badge,
  badgeTone,
  to,
  valueTone = 'default',
}: {
  title: string
  value: string
  hint?: string
  icon: LucideIcon
  tone?: KpiTone
  isLoading?: boolean
  negative?: boolean
  badge?: string
  badgeTone?: KpiBadgeTone
  to?: string
  valueTone?: 'default' | 'success' | 'cyan' | 'danger'
}) {
  const resolvedValueClass =
    negative || valueTone === 'danger'
      ? 'text-sem-danger'
      : valueTone === 'success'
        ? 'text-sem-success'
        : valueTone === 'cyan'
          ? 'text-brand-cyan'
          : 'text-ink-primary'

  const resolvedBadgeTone: KpiBadgeTone =
    badgeTone ??
    (tone === 'emerald' || tone === 'amber' || tone === 'rose' || tone === 'sky'
      ? tone
      : 'slate')

  const cardClassName = cn(
    'bento-glass group flex flex-col justify-between gap-2.5 rounded-3xl p-5 transition-all',
    to && 'hover:-translate-y-0.5 hover:border-brand-cyan/50',
  )

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xs font-semibold text-ink-muted">{title}</h2>
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-2xl',
            TONES[tone],
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>

      {isLoading ? (
        <div className="h-8 w-36 animate-pulse rounded-xl bg-slate-200/70" />
      ) : (
        <p
          className={cn(
            'font-mono text-xl font-bold tracking-tight tabular-nums lg:text-[22px]',
            resolvedValueClass,
          )}
        >
          {value}
        </p>
      )}

      {badge ? (
        <span
          className={cn(
            'self-start rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
            BADGE_TONES[resolvedBadgeTone],
          )}
        >
          {badge}
        </span>
      ) : null}

      {hint ? (
        <p className="text-[11px] font-medium text-ink-muted">{hint}</p>
      ) : null}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={cardClassName}>
        {content}
      </Link>
    )
  }

  return <div className={cardClassName}>{content}</div>
}
