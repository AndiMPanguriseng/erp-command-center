import * as L from 'leaflet'
import { useEffect, useMemo } from 'react'
import {
  MapContainer,
  Marker,
  TileLayer,
  ZoomControl,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  CARTO_ATTRIBUTION,
  CARTO_SUBDOMAINS,
  CARTO_TILE_URL,
} from '@/lib/map-tiles'
import type { MapPinColor, MapProject } from '@/types/map'

const PIN_BG: Record<MapPinColor, string> = {
  GREEN: 'bg-emerald-500',
  AMBER: 'bg-amber-500',
  RED: 'bg-rose-600',
}

export const PIN_LABEL_MIN_ZOOM = 13

export const PIN_LABEL_CLASS =
  'karyaops-pin-label pointer-events-none absolute top-1/2 left-full z-10 ml-1.5 -translate-y-1/2 rounded-full border border-white/95 bg-white/90 px-3 py-1 text-[11px] font-bold whitespace-nowrap text-ink-primary shadow-md backdrop-blur-md'

export function pinLabelText(project: {
  clientName: string
  projectCode: string
}): string {
  return `${project.clientName} / ${project.projectCode}`
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char] ?? char,
  )
}

export function buildPinHtml(
  color: MapPinColor,
  label?: string,
  isSelected = false,
): string {
  const pulse =
    color === 'RED'
      ? '<span class="absolute size-11 rounded-full bg-rose-500/35 animate-ping"></span>'
      : isSelected
        ? '<span class="absolute size-10 rounded-full bg-sky-400/30 animate-ping"></span>'
        : ''
  const ring = isSelected
    ? 'ring-4 ring-sky-400/45 scale-110'
    : 'hover:scale-110'
  const labelStyle = isSelected ? ' style="opacity: 1"' : ''
  const labelHtml = label
    ? `<span class="${PIN_LABEL_CLASS}"${labelStyle}>${escapeHtml(label)}</span>`
    : ''

  return `
    <div class="relative flex size-12 items-center justify-center">
      ${pulse}
      <span class="relative flex size-7 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform ${PIN_BG[color]} ${ring}">
        <span class="size-2 rounded-full bg-white"></span>
      </span>
      ${labelHtml}
    </div>
  `
}

function MapZoomLabels() {
  const map = useMap()

  useEffect(() => {
    const container = map.getContainer()
    const sync = () => {
      container.classList.toggle(
        'karyaops-labels-on',
        map.getZoom() >= PIN_LABEL_MIN_ZOOM,
      )
    }

    sync()
    map.on('zoom', sync)
    return () => {
      map.off('zoom', sync)
      container.classList.remove('karyaops-labels-on')
    }
  }, [map])

  return null
}

function MapViewController({
  center,
  zoom,
}: {
  center: [number, number]
  zoom: number
}) {
  const map = useMap()

  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 })
  }, [map, center, zoom])

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 200)
    return () => window.clearTimeout(timer)
  }, [map])

  return null
}

export function CommandCenterMap({
  projects,
  center,
  zoom,
  selectedId,
  onSelect,
}: {
  projects: MapProject[]
  center: [number, number]
  zoom: number
  selectedId: string | null
  onSelect: (project: MapProject) => void
}) {
  const pins = useMemo(
    () =>
      projects
        .filter(
          (project) =>
            typeof project.latitude === 'number' &&
            typeof project.longitude === 'number',
        )
        .map((project) => ({
          project,
          icon: L.divIcon({
            className: 'karyaops-pin border-0 bg-transparent',
            html: buildPinHtml(
              project.pinColor,
              pinLabelText(project),
              selectedId === project.id,
            ),
            iconSize: [48, 48],
            iconAnchor: [24, 24],
          }),
        })),
    [projects, selectedId],
  )

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      zoomControl={false}
      className="size-full bg-sky-50"
    >
      <TileLayer
        url={CARTO_TILE_URL}
        attribution={CARTO_ATTRIBUTION}
        subdomains={CARTO_SUBDOMAINS}
      />
      <ZoomControl position="bottomright" />
      <MapViewController center={center} zoom={zoom} />
      <MapZoomLabels />

      {pins.map(({ project, icon }) => (
        <Marker
          key={project.id}
          position={[project.latitude as number, project.longitude as number]}
          icon={icon}
          title={`${project.projectCode} • ${project.clientName}`}
          eventHandlers={{ click: () => onSelect(project) }}
          zIndexOffset={selectedId === project.id ? 500 : 0}
        />
      ))}
    </MapContainer>
  )
}
