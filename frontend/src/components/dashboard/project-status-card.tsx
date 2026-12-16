import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { PROJECT_STATUS_LABELS } from '@/lib/status'
import type { ProjectStatus, ProjectSummary } from '@/types/projects'

const STATUS_ORDER: ProjectStatus[] = [
  'PENDING_APPROVAL',
  'APPROVED',
  'SURVEY',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
]

const STATUS_COLORS: Record<ProjectStatus, string> = {
  PENDING_APPROVAL: '#94a3b8',
  APPROVED: '#059669',
  SURVEY: '#0284c7',
  IN_PROGRESS: '#4f46e5',
  COMPLETED: '#0d9488',
  CANCELLED: '#e11d48',
}

export function ProjectStatusCard({
  projects,
  isLoading,
}: {
  projects: ProjectSummary[]
  isLoading: boolean
}) {
  const counts = STATUS_ORDER.map((status) => ({
    status,
    count: projects.filter((project) => project.status === status).length,
  })).filter((entry) => entry.count > 0)

  const total = projects.length

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-slate-900">
          Status Proyek
        </CardTitle>
        <CardDescription className="text-xs">
          Distribusi {total} SPK yang tercatat di sistem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[240px] w-full animate-pulse rounded-lg bg-slate-100" />
        ) : total === 0 ? (
          <div className="flex h-[240px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-400">
            Belum ada proyek.
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={counts}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={54}
                    outerRadius={80}
                    paddingAngle={2}
                    strokeWidth={2}
                  >
                    {counts.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold tabular-nums text-slate-900">
                  {total}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  Total SPK
                </span>
              </div>
            </div>

            <ul className="flex w-full flex-col gap-2">
              {counts.map((entry) => (
                <li
                  key={entry.status}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-600">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[entry.status] }}
                    />
                    {PROJECT_STATUS_LABELS[entry.status]}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {entry.count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
