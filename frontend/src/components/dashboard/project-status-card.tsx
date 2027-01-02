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
  PENDING_APPROVAL: '#D97706',
  APPROVED: '#047857',
  SURVEY: '#38BDF8',
  IN_PROGRESS: '#0369A1',
  COMPLETED: '#1D4ED8',
  CANCELLED: '#E11D48',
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
    <Card>
      <CardHeader>
        <CardTitle>Status Proyek</CardTitle>
        <CardDescription className="text-ink-muted">
          Distribusi {total} SPK yang tercatat di sistem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[240px] w-full animate-pulse rounded-2xl bg-slate-200/70" />
        ) : total === 0 ? (
          <div className="flex h-[240px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/50 text-sm font-medium text-ink-muted">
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
                <span className="font-mono text-2xl font-bold text-ink-primary tabular-nums">
                  {total}
                </span>
                <span className="text-[11px] font-semibold text-ink-muted">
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
                  <span className="flex items-center gap-2 font-semibold text-ink-secondary">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[entry.status] }}
                    />
                    {PROJECT_STATUS_LABELS[entry.status]}
                  </span>
                  <span className="font-mono font-bold text-ink-primary tabular-nums">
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
