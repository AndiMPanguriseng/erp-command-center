import { AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-react'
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
    <Card className="border border-slate-200/90 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <AlertTriangle
            className={cn(
              'size-4',
              alerts.length > 0 ? 'text-rose-600' : 'text-emerald-600',
            )}
          />
          Peringatan Burn-Rate &amp; Anggaran
        </CardTitle>
        <CardDescription className="text-xs">
          Proyek aktif dengan serapan biaya &ge; 80% atau melampaui progres fisik.
        </CardDescription>
        <CardAction>
          <span
            className={cn(
              'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
              alerts.length > 0
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700',
            )}
          >
            {alerts.length} Proyek
          </span>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {isLoading ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-24 w-full animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              Anggaran Proyek Terkendali
            </p>
            <p className="max-w-sm text-xs text-slate-500">
              Belum ada proyek aktif yang melampaui ambang serapan anggaran atau
              mengalami anomali burn-rate.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {alerts.map((alert) => (
              <Link
                key={alert.projectId}
                to={`/projects/${alert.projectId}`}
                className="group flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 transition-colors hover:border-sky-300 hover:bg-sky-50/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-sky-700">
                        {alert.projectCode}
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
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900 group-hover:text-sky-800">
                      {alert.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {alert.clientName}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-sky-700 group-hover:underline">
                    Detail
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>

                <BudgetAbsorptionBar
                  estimatedCost={alert.estimatedCost}
                  approvedExpenses={alert.approvedExpenses}
                  progressPercent={alert.progressPercent}
                />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
