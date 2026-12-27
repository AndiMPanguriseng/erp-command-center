import { CheckCircle2, FilePlus2, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import { PROJECT_STATUS_BADGES, PROJECT_STATUS_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { UnbilledProjectAlert } from '@/types/dashboard'

export function UnbilledRevenueCard({
  projects,
  totalUnbilled,
  isLoading = false,
}: {
  projects: UnbilledProjectAlert[]
  totalUnbilled: number
  isLoading?: boolean
}) {
  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Layers className="size-4 text-sky-700" />
              Proyek Siap Tagih (Unbilled)
            </CardTitle>
            <CardDescription className="text-xs">
              Progres ≥ 80% atau selesai yang belum ditagih penuh.
            </CardDescription>
          </div>
          {!isLoading && projects.length > 0 ? (
            <span className="shrink-0 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-sky-800">
              {formatCompactCurrency(totalUnbilled)}
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-20 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              Tidak ada unbilled revenue
            </p>
            <p className="max-w-xs text-xs text-slate-500">
              Semua proyek progres ≥ 80% dan selesai sudah ditagih penuh.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs">
              <span className="font-medium text-sky-900">
                Total Siap Ditagih ({projects.length} proyek)
              </span>
              <span className="font-bold tabular-nums text-sky-800">
                {formatCurrency(totalUnbilled)}
              </span>
            </div>

            <ul className="flex flex-col gap-2">
              {projects.slice(0, 5).map((project) => (
                <li
                  key={project.projectId}
                  className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-sky-700">
                          {project.projectCode}
                        </span>
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            PROJECT_STATUS_BADGES[project.status],
                          )}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                        <span className="rounded-full border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-700">
                          {project.progressPercent}%
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                        {project.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {project.clientName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-slate-500">
                        Belum ditagih (Kontrak{' '}
                        {formatCompactCurrency(project.contractValue)})
                      </p>
                      <p className="text-xs font-bold tabular-nums text-sky-800">
                        {formatCurrency(project.unbilledAmount)}
                      </p>
                    </div>
                    <Link
                      to={`/finance/invoices?projectId=${encodeURIComponent(project.projectId)}`}
                      className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-sky-700 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800"
                    >
                      <FilePlus2 className="size-3.5" />
                      Buat Invoice
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
