import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Radar,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useMapProjects } from '@/hooks/use-command-center'
import { PIN_COLOR_BADGES, PIN_COLOR_DOTS, PIN_COLOR_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'
import type { MapPinColor, MapProject } from '@/types/map'

const RISK_PRIORITY: Record<MapPinColor, number> = {
  RED: 0,
  AMBER: 1,
  GREEN: 2,
}

function getAbsorption(project: MapProject): number {
  if (typeof project.budgetAbsorptionPercent === 'number') {
    return project.budgetAbsorptionPercent
  }
  if (project.estimatedCost > 0) {
    return Math.round((project.approvedExpenses / project.estimatedCost) * 100)
  }
  return 0
}

export function MiniCommandMapCard() {
  const mapQuery = useMapProjects()
  const projects = mapQuery.data ?? []
  const isLoading = mapQuery.isLoading

  const redCount = projects.filter((project) => project.pinColor === 'RED').length
  const amberCount = projects.filter(
    (project) => project.pinColor === 'AMBER',
  ).length
  const greenCount = projects.filter(
    (project) => project.pinColor === 'GREEN',
  ).length

  const highestRiskProjects = projects
    .filter(
      (project) => project.pinColor === 'RED' || project.pinColor === 'AMBER',
    )
    .sort((a, b) => {
      const severityDiff =
        RISK_PRIORITY[a.pinColor] - RISK_PRIORITY[b.pinColor]
      if (severityDiff !== 0) {
        return severityDiff
      }
      const absorptionDiff = getAbsorption(b) - getAbsorption(a)
      if (absorptionDiff !== 0) {
        return absorptionDiff
      }
      return a.progressPercent - b.progressPercent
    })
    .slice(0, 3)

  return (
    <Card className="flex h-full flex-col border border-slate-200/90 bg-white shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Radar className="size-4 text-sky-700" />
          Radar Risiko Lapangan
        </CardTitle>
        <CardDescription className="text-xs">
          Distribusi status pin peta dan 3 proyek prioritas penanganan.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
            <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-rose-600" />
                  <span className="text-[10px] font-semibold text-rose-700 uppercase">
                    Merah
                  </span>
                </div>
                <p className="mt-1 text-xl font-bold tabular-nums text-rose-800">
                  {redCount}
                </p>
                <p className="text-[10px] text-rose-600">Overdue / Over</p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" />
                  <span className="text-[10px] font-semibold text-amber-800 uppercase">
                    Kuning
                  </span>
                </div>
                <p className="mt-1 text-xl font-bold tabular-nums text-amber-800">
                  {amberCount}
                </p>
                <p className="text-[10px] text-amber-700">Pantau ketat</p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-semibold text-emerald-800 uppercase">
                    Hijau
                  </span>
                </div>
                <p className="mt-1 text-xl font-bold tabular-nums text-emerald-800">
                  {greenCount}
                </p>
                <p className="text-[10px] text-emerald-700">On track</p>
              </div>
            </div>

            {highestRiskProjects.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-3.5 text-xs text-emerald-800">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>
                  Tidak ada proyek berstatus pin Merah atau Kuning saat ini.
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Prioritas Risiko Tertinggi
                </p>
                {highestRiskProjects.map((project) => {
                  const absorption = getAbsorption(project)
                  const cityProvince = [project.city, project.province]
                    .filter(Boolean)
                    .join(', ')

                  return (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className="group flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5 transition-colors hover:border-sky-300 hover:bg-sky-50/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-semibold text-sky-700">
                              {project.projectCode}
                            </span>
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                                PIN_COLOR_BADGES[project.pinColor],
                              )}
                            >
                              <span
                                className={cn(
                                  'size-1.5 rounded-full',
                                  PIN_COLOR_DOTS[project.pinColor],
                                )}
                              />
                              {PIN_COLOR_LABELS[project.pinColor]}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs font-semibold text-slate-900 group-hover:text-sky-800">
                            {project.title}
                          </p>
                        </div>
                        <ArrowUpRight className="size-3.5 shrink-0 text-slate-400 group-hover:text-sky-700" />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex min-w-0 items-center gap-1 truncate">
                          <MapPin className="size-3 shrink-0 text-slate-400" />
                          <span className="truncate">
                            {cityProvince || project.clientName}
                          </span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums text-slate-700">
                          Serapan {absorption}% • Progres {project.progressPercent}%
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        )}

        <Button
          className="h-9 w-full gap-2 bg-sky-700 text-xs font-semibold text-white hover:bg-sky-800"
          render={<Link to="/map" />}
        >
          <MapPin className="size-4" />
          Buka Peta Command Center
          <ArrowRight className="size-4" />
        </Button>
      </CardContent>
    </Card>
  )
}
