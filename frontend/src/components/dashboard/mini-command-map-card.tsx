import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Map,
  MapPin,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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

  const cities = Array.from(
    new Set(
      projects
        .map((project) => project.city?.replace(/^Kota\s+/i, '').trim())
        .filter((city): city is string => Boolean(city)),
    ),
  ).slice(0, 3)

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
    <Card className="flex h-full flex-col justify-between">
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-sky-100/90 text-brand-cyan">
              <Map className="size-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-ink-primary">
                Command Center Map
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                <span className="font-mono font-semibold text-sem-success tabular-nums">
                  {greenCount} Hijau
                </span>{' '}
                •{' '}
                <span className="font-mono font-semibold text-amber-800 tabular-nums">
                  {amberCount} Kuning
                </span>{' '}
                •{' '}
                <span className="font-mono font-semibold text-sem-danger tabular-nums">
                  {redCount} Merah
                </span>
                {cities.length > 0 ? ` (${cities.join(', ')})` : ''}
              </p>
            </div>
          </div>

          <Button
            className="brand-grad h-10 shrink-0 gap-1.5 rounded-full px-4 text-xs font-bold text-white shadow-cta"
            render={<Link to="/map" />}
          >
            Buka Peta Penuh
            <ArrowRight className="size-3.5" />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-2xl bg-slate-200/70"
                />
              ))}
            </div>
            <div className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/75 p-3">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-rose-600" />
                  <span className="text-[10px] font-bold tracking-wide text-rose-800 uppercase">
                    Merah
                  </span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-sem-danger tabular-nums">
                  {redCount}
                </p>
                <p className="text-[10px] font-medium text-rose-700">
                  Overdue / Over
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/75 p-3">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" />
                  <span className="text-[10px] font-bold tracking-wide text-amber-900 uppercase">
                    Kuning
                  </span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-amber-900 tabular-nums">
                  {amberCount}
                </p>
                <p className="text-[10px] font-medium text-amber-800">
                  Pantau ketat
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/75 p-3">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold tracking-wide text-emerald-900 uppercase">
                    Hijau
                  </span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-sem-success tabular-nums">
                  {greenCount}
                </p>
                <p className="text-[10px] font-medium text-emerald-800">
                  On track
                </p>
              </div>
            </div>

            {highestRiskProjects.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 p-3.5 text-xs font-medium text-emerald-900">
                <CheckCircle2 className="size-4 shrink-0 text-sem-success" />
                <span>
                  Tidak ada proyek berstatus pin Merah atau Kuning saat ini.
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                  Prioritas Risiko Lapangan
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
                      className="group flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-white/75 p-3 transition-colors hover:border-brand-cyan/50 hover:bg-sky-50/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-brand-cyan">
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
                          <p className="mt-0.5 truncate text-xs font-bold text-ink-primary group-hover:text-brand-cyan">
                            {project.title}
                          </p>
                        </div>
                        <ArrowUpRight className="size-3.5 shrink-0 text-ink-muted group-hover:text-brand-cyan" />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                        <span className="inline-flex min-w-0 items-center gap-1 truncate">
                          <MapPin className="size-3 shrink-0 text-ink-muted" />
                          <span className="truncate">
                            {cityProvince || project.clientName}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-secondary tabular-nums">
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
      </CardContent>
    </Card>
  )
}
