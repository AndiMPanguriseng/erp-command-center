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
    <Card>
      <CardHeader className="pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <Layers className="size-4 shrink-0 text-brand-cyan" />
              <span>Proyek Siap Ditagih (Unbilled Revenue)</span>
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs text-ink-muted">
              Progres ≥ 80% atau selesai yang belum ditagih penuh.
            </CardDescription>
          </div>
          {!isLoading && projects.length > 0 ? (
            <span className="shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-900">
              {projects.length} SPK
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-20 w-full animate-pulse rounded-2xl bg-white/75"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/70 py-7 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100/80 text-sem-success">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-bold text-ink-primary">
              Tidak ada unbilled revenue
            </p>
            <p className="max-w-xs text-xs text-ink-muted">
              Semua proyek progres ≥ 80% dan selesai sudah ditagih penuh.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/80 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-sky-900">
                Total Siap Ditagih
              </span>
              <span className="font-mono font-bold text-brand-cyan tabular-nums">
                {formatCurrency(totalUnbilled)}
              </span>
            </div>

            <ul className="flex flex-col gap-2.5">
              {projects.slice(0, 4).map((project) => (
                <li
                  key={project.projectId}
                  className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/75 bg-white/85 p-3.5 transition-colors hover:border-sky-300/80"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-ink-primary">
                          {project.projectCode}
                        </span>
                        <span className="text-[11px] font-semibold text-ink-muted">
                          • Progres {project.progressPercent}%
                        </span>
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                            PROJECT_STATUS_BADGES[project.status],
                          )}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-ink-secondary">
                        <span className="font-semibold text-ink-primary">
                          {project.clientName}
                        </span>{' '}
                        — {project.title}
                      </p>
                      <p className="mt-1 font-mono text-xs font-bold text-brand-cyan tabular-nums">
                        Sisa: {formatCurrency(project.unbilledAmount)}
                        <span className="ml-1.5 font-sans text-[10px] font-medium text-ink-muted">
                          (Kontrak {formatCompactCurrency(project.contractValue)})
                        </span>
                      </p>
                    </div>
                    <Link
                      to={`/finance/invoices?projectId=${encodeURIComponent(project.projectId)}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-100 px-3 py-2 text-xs font-bold text-sky-900 transition-colors hover:bg-sky-200"
                    >
                      <FilePlus2 className="size-3.5" />
                      Tagih Sekarang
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
