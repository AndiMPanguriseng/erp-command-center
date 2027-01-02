import { ArrowRight, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ProfitComparisonPoint } from '@/types/dashboard'

export function TopProjectsCard({
  data,
  isLoading,
}: {
  data: ProfitComparisonPoint[]
  isLoading: boolean
}) {
  const topProjects = [...data]
    .sort((a, b) => b.realProfit - a.realProfit)
    .slice(0, 5)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Proyek by Profit Riil</CardTitle>
        <CardDescription className="text-ink-muted">
          Kontribusi realisasi profit bersih tertinggi dari proyek berjalan &amp;
          selesai.
        </CardDescription>
        <CardAction>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-cyan hover:underline"
          >
            Lihat semua
            <ArrowRight className="size-3.5" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-12 w-full animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : topProjects.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/50 text-xs font-medium text-ink-muted">
            Belum ada data profit.
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-5">
            {topProjects.map((project, index) => (
              <li key={project.projectId}>
                <Link
                  to={`/projects/${project.projectId}`}
                  className="group flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white/75 p-3.5 transition-colors hover:border-brand-cyan/50 hover:bg-sky-50/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-brand-cyan">
                      {project.projectCode}
                    </span>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-100/90 font-mono text-[10px] font-bold text-brand-cyan">
                      #{index + 1}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-bold text-ink-primary group-hover:text-brand-cyan">
                    {project.title}
                  </p>
                  <div className="flex items-center gap-1 pt-1">
                    <TrendingUp
                      className={cn(
                        'size-3.5 shrink-0',
                        project.realProfit < 0
                          ? 'text-sem-danger'
                          : 'text-sem-success',
                      )}
                    />
                    <span
                      className={cn(
                        'font-mono text-xs font-bold tabular-nums',
                        project.realProfit < 0
                          ? 'text-sem-danger'
                          : 'text-sem-success',
                      )}
                    >
                      {formatCurrency(project.realProfit)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
