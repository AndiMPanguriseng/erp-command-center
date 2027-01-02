import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { SERVICE_TYPE_BADGES, SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { BurnRateAlert } from '@/types/dashboard'

export function BurnRateAlertsCard({
  alerts,
  isLoading,
}: {
  alerts: BurnRateAlert[]
  isLoading: boolean
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle
            className={cn(
              'size-4',
              alerts.length > 0 ? 'text-sem-danger' : 'text-sem-success',
            )}
          />
          Peringatan Burn-Rate Biaya
        </CardTitle>
        <CardDescription className="text-ink-muted">
          Proyek aktif dengan serapan biaya &ge; 80% atau melampaui progres fisik.
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums',
              alerts.length > 0
                ? 'border-rose-200 bg-rose-100/90 text-rose-800'
                : 'border-emerald-200 bg-emerald-100/90 text-emerald-800',
            )}
          >
            {alerts.length}
          </span>
          <Link
            to="/projects"
            className="text-xs font-semibold text-brand-cyan hover:underline"
          >
            Lihat semua
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-24 w-full animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-sem-success">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-bold text-ink-primary">
              Anggaran Proyek Terkendali
            </p>
            <p className="max-w-sm text-xs text-ink-muted">
              Belum ada proyek aktif yang melampaui ambang serapan anggaran atau
              mengalami anomali burn-rate.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {alerts.slice(0, 3).map((alert) => {
              const isOver = alert.absorptionPercent > 100
              return (
                <Link
                  key={alert.projectId}
                  to={`/projects/${alert.projectId}`}
                  className={cn(
                    'group flex flex-col gap-2.5 rounded-2xl border bg-white/75 p-3.5 transition-colors',
                    isOver
                      ? 'border-rose-200 hover:border-sem-danger'
                      : 'border-amber-200 hover:border-sem-warning',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-ink-primary group-hover:text-brand-cyan">
                          {alert.projectCode}
                        </span>
                        <span className="text-xs text-ink-muted">•</span>
                        <span className="truncate text-xs font-semibold text-ink-secondary">
                          {alert.clientName}
                        </span>
                        <span
                          className={cn(
                            'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            SERVICE_TYPE_BADGES[alert.serviceType],
                          )}
                        >
                          {SERVICE_TYPE_LABELS[alert.serviceType]}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-medium text-ink-secondary">
                        {alert.title}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums',
                        isOver
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-900',
                      )}
                    >
                      {alert.absorptionPercent}%
                    </span>
                  </div>

                  <BudgetAbsorptionBar
                    estimatedCost={alert.estimatedCost}
                    approvedExpenses={alert.approvedExpenses}
                    progressPercent={alert.progressPercent}
                    compact
                  />
                </Link>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
