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
  tone: 'sky' | 'teal'
}) {
  const margin = calcMargin(bucket)
  const Icon = tone === 'sky' ? Wrench : ShieldCheck

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-lg border',
              tone === 'sky'
                ? 'border-sky-200 bg-sky-50 text-sky-700'
                : 'border-teal-200 bg-teal-50 text-teal-700',
            )}
          >
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <p className="text-[11px] text-slate-500">{subtitle}</p>
          </div>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
            tone === 'sky'
              ? 'border-sky-200 bg-sky-50 text-sky-800'
              : 'border-teal-200 bg-teal-50 text-teal-800',
          )}
        >
          {bucket.count} Proyek
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-2.5">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Pendapatan
          </p>
          <p
            className="mt-0.5 text-xs font-bold tabular-nums text-slate-900"
            title={formatCurrency(bucket.revenue)}
          >
            {formatCompactCurrency(bucket.revenue)}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Profit Riil
          </p>
          <p
            className={cn(
              'mt-0.5 text-xs font-bold tabular-nums',
              bucket.realProfit < 0 ? 'text-rose-600' : 'text-emerald-700',
            )}
            title={formatCurrency(bucket.realProfit)}
          >
            {formatCompactCurrency(bucket.realProfit)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Margin Riil
          </p>
          <p
            className={cn(
              'mt-0.5 text-xs font-bold tabular-nums',
              margin < 0 ? 'text-rose-600' : 'text-slate-900',
            )}
          >
            {margin.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              tone === 'sky' ? 'bg-sky-600' : 'bg-teal-600',
            )}
            style={{ width: `${Math.min(100, Math.max(0, sharePercent))}%` }}
          />
        </div>
        <span className="text-[10px] font-semibold tabular-nums text-slate-500">
          {sharePercent}% porsi omzet
        </span>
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
    <Card className="h-full border border-slate-200/90 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Layers className="size-4 text-sky-700" />
          Bauran Layanan MEP &amp; HVAC
        </CardTitle>
        <CardDescription className="text-xs">
          Perbandingan kontribusi Instalasi Baru vs Preventive Maintenance
          (Retainer).
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-100" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : (
          <>
            <BreakdownRow
              title={SERVICE_TYPE_LABELS.INSTALLATION}
              subtitle="Proyek konstruksi & pemasangan unit baru"
              bucket={installation}
              sharePercent={installationShare}
              tone="sky"
            />
            <BreakdownRow
              title={`${SERVICE_TYPE_LABELS.PREVENTIVE_MAINTENANCE} (Retainer)`}
              subtitle="Kontrak perawatan berkala & repeat order"
              bucket={maintenance}
              sharePercent={maintenanceShare}
              tone="teal"
            />
          </>
        )}
      </CardContent>
    </Card>
  )
}
