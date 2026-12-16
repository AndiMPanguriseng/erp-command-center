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
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-slate-900">
          Top Proyek by Profit
        </CardTitle>
        <CardDescription className="text-xs">
          Realisasi profit bersih tertinggi.
        </CardDescription>
        <CardAction>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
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
                className="h-12 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : topProjects.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            Belum ada data profit.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {topProjects.map((project, index) => (
              <li
                key={project.projectId}
                className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold text-slate-900">
                    {project.title}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-indigo-600">
                    {project.projectCode}
                  </span>
                </span>
                <span className="flex items-center gap-1 text-sm font-bold tabular-nums text-emerald-600">
                  <TrendingUp className="size-3.5" />
                  {formatCurrency(project.realProfit)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
