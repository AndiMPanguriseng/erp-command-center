import { Layers, ShieldCheck, Wrench } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import { SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type {
  ServiceTypeBreakdown,
  ServiceTypeBreakdownBucket,
} from '@/types/dashboard'

const EMPTY_BUCKET: ServiceTypeBreakdownBucket = {
  count: 0,
  revenue: 0,
  realProfit: 0,
}

function calcMargin(bucket: ServiceTypeBreakdownBucket): number {
  if (bucket.revenue <= 0) {
    return 0
  }
  return (bucket.realProfit / bucket.revenue) * 100
}

function BreakdownRow({
  title,
  subtitle,
  bucket,
  sharePercent,
  tone,
}: {
  title: string
  subtitle: string
  bucket: ServiceTypeBreakdownBucket
  sharePercent: number
  tone: 'cobalt' | 'cyan'
}) {
  const margin = calcMargin(bucket)
  const Icon = tone === 'cobalt' ? Wrench : ShieldCheck

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/75 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-xl border',
              tone === 'cobalt'
                ? 'border-blue-200 bg-blue-50 text-brand-cobalt'
                : 'border-sky-200 bg-sky-50 text-brand-cyan',
            )}
          >
            <Icon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink-primary">{title}</p>
            <p className="truncate text-[11px] text-ink-muted">{subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full border border-slate-200/80 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-ink-secondary tabular-nums">
            {bucket.count} SPK
          </span>
          <span
            className={cn(
              'font-mono text-xs font-bold tabular-nums',
              tone === 'cobalt' ? 'text-brand-cobalt' : 'text-brand-cyan',
            )}
          >
            {sharePercent}%
          </span>
        </div>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            tone === 'cobalt' ? 'bg-brand-cobalt' : 'bg-brand-cyan',
          )}
          style={{ width: `${Math.min(100, Math.max(0, sharePercent))}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <div>
          <p className="text-[10px] font-semibold text-ink-muted">Pendapatan</p>
          <p
            className="font-mono text-xs font-bold text-ink-primary tabular-nums"
            title={formatCurrency(bucket.revenue)}
          >
            {formatCompactCurrency(bucket.revenue)}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold text-ink-muted">Profit Riil</p>
          <p
            className={cn(
              'font-mono text-xs font-bold tabular-nums',
              bucket.realProfit < 0 ? 'text-sem-danger' : 'text-sem-success',
            )}
            title={formatCurrency(bucket.realProfit)}
          >
            {formatCompactCurrency(bucket.realProfit)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold text-ink-muted">Margin</p>
          <p
            className={cn(
              'font-mono text-xs font-bold tabular-nums',
              margin < 0 ? 'text-sem-danger' : 'text-ink-primary',
            )}
          >
            {margin.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
          </p>
        </div>
      </div>
    </div>
  )
}

export function ServiceTypeBreakdownCard({
  breakdown,
  isLoading,
}: {
  breakdown: ServiceTypeBreakdown | undefined
  isLoading: boolean
}) {
  const installation = breakdown?.installation ?? EMPTY_BUCKET
  const maintenance = breakdown?.preventiveMaintenance ?? EMPTY_BUCKET
  const totalRevenue = installation.revenue + maintenance.revenue

  const installationShare =
    totalRevenue > 0 ? Math.round((installation.revenue / totalRevenue) * 100) : 0
  const maintenanceShare =
    totalRevenue > 0 ? Math.max(0, 100 - installationShare) : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="size-4 text-brand-cyan" />
          Breakdown Tipe Layanan
        </CardTitle>
        <CardDescription className="text-ink-muted">
          Kontribusi omzet Instalasi Baru vs Preventive Maintenance (Retainer).
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-200/70" />
          </div>
        ) : (
          <>
            <BreakdownRow
              title={SERVICE_TYPE_LABELS.INSTALLATION}
              subtitle="Proyek konstruksi & unit baru"
              bucket={installation}
              sharePercent={installationShare}
              tone="cobalt"
            />
            <BreakdownRow
              title={`${SERVICE_TYPE_LABELS.PREVENTIVE_MAINTENANCE} (Retainer)`}
              subtitle="Perawatan berkala & repeat order"
              bucket={maintenance}
              sharePercent={maintenanceShare}
              tone="cyan"
            />
          </>
        )}
      </CardContent>
    </Card>
  )
}
