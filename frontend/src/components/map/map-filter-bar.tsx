import type { MapProject } from '@/types/map'
import type { ProjectStatus } from '@/types/projects'
import { PROJECT_STATUS_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'

export type MapRenderMode = 'leaflet' | 'maplibre'

export type AreaKey = 'ALL' | 'MAKASSAR' | 'JAKARTA' | 'SURABAYA'

export const AREA_PRESETS: Record<
  AreaKey,
  {
    label: string
    center: [number, number]
    zoom: number
    province?: string
    city?: string
  }
> = {
  ALL: {
    label: 'Seluruh Indonesia',
    center: [-2.5489, 118.0149],
    zoom: 5,
  },
  MAKASSAR: {
    label: 'Sulawesi Selatan (Makassar)',
    center: [-5.1477, 119.4327],
    zoom: 12,
    province: 'Sulawesi Selatan',
    city: 'Kota Makassar',
  },
  JAKARTA: {
    label: 'DKI Jakarta',
    center: [-6.2088, 106.8456],
    zoom: 12,
    province: 'DKI Jakarta',
  },
  SURABAYA: {
    label: 'Jawa Timur (Surabaya)',
    center: [-7.2575, 112.7521],
    zoom: 12,
    province: 'Jawa Timur',
    city: 'Kota Surabaya',
  },
}

const STATUS_ORDER: ProjectStatus[] = [
  'PENDING_APPROVAL',
  'APPROVED',
  'SURVEY',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
]

export function MapFilterBar({
  area,
  onAreaChange,
  status,
  onStatusChange,
  salesId,
  onSalesChange,
  projects,
  total,
  mapMode,
  onMapModeChange,
}: {
  area: AreaKey
  onAreaChange: (area: AreaKey) => void
  status: ProjectStatus | 'ALL'
  onStatusChange: (status: ProjectStatus | 'ALL') => void
  salesId: string
  onSalesChange: (salesId: string) => void
  projects: MapProject[]
  total: number
  mapMode: MapRenderMode
  onMapModeChange: (mode: MapRenderMode) => void
}) {
  const salesOptions = Array.from(
    new Map(projects.map((project) => [project.salesId, project.salesName])),
  ).sort((a, b) => a[1].localeCompare(b[1]))

  const statusCounts = STATUS_ORDER.map((value) => ({
    value,
    count: projects.filter((project) => project.status === value).length,
  })).filter((entry) => entry.count > 0)

  const selectClass =
    'h-8 cursor-pointer rounded-full border border-slate-200/75 bg-white/80 px-3 text-xs font-semibold text-ink-primary outline-none transition-colors hover:border-brand-cyan/50 focus:border-brand-cyan focus:ring-2 focus:ring-sky-400/30'

  return (
    <div className="bento-glass pointer-events-auto absolute top-3.5 right-3.5 left-3.5 z-20 flex flex-wrap items-center gap-2 rounded-3xl px-3 py-2 shadow-rail lg:right-[452px] lg:rounded-full">
      <select
        aria-label="Filter area"
        value={area}
        onChange={(event) => onAreaChange(event.target.value as AreaKey)}
        className={selectClass}
      >
        {(Object.keys(AREA_PRESETS) as AreaKey[]).map((key) => (
          <option key={key} value={key}>
            Area: {AREA_PRESETS[key].label}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter status proyek"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as ProjectStatus | 'ALL')
        }
        className={selectClass}
      >
        <option value="ALL">Status: Semua ({projects.length})</option>
        {statusCounts.map((entry) => (
          <option key={entry.value} value={entry.value}>
            {PROJECT_STATUS_LABELS[entry.value]} ({entry.count})
          </option>
        ))}
      </select>

      <select
        aria-label="Filter sales PIC"
        value={salesId}
        onChange={(event) => onSalesChange(event.target.value)}
        className={selectClass}
      >
        <option value="ALL">Sales: Semua</option>
        {salesOptions.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>

      <div
        role="group"
        aria-label="Pilih engine peta"
        className="ml-auto flex items-center rounded-full border border-slate-200/80 bg-white/75 p-0.5"
      >
        {(
          [
            { value: 'leaflet', label: 'Leaflet' },
            { value: 'maplibre', label: 'MapLibre' },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={mapMode === option.value}
            onClick={() => onMapModeChange(option.value)}
            className={cn(
              'h-7 cursor-pointer rounded-full px-3 text-[11px] font-bold transition-all',
              mapMode === option.value
                ? 'brand-grad text-white shadow-cta'
                : 'text-ink-secondary hover:text-brand-cyan',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <span className="hidden rounded-full border border-sky-200/80 bg-sky-100/80 px-2.5 py-1 font-mono text-[11px] font-bold text-sky-900 tabular-nums md:inline-flex">
        {total} proyek
      </span>
    </div>
  )
}
