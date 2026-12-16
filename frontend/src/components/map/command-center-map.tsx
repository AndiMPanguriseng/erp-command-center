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
import type { MapPinColor, MapProject } from '@/types/map'

const RAW_CARTO_KEY = (
  import.meta.env.VITE_CARTO_API_KEY ?? ''
).trim()
const CARTO_API_KEY =
  RAW_CARTO_KEY.match(/[?&]key=([^&]+)/)?.[1] ?? RAW_CARTO_KEY

const TILE_URL = `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`

const PIN_BG: Record<MapPinColor, string> = {
  GREEN: 'bg-emerald-500',
  AMBER: 'bg-amber-500',
  RED: 'bg-rose-600',
}

export const PIN_LABEL_MIN_ZOOM = 13

export const PIN_LABEL_CLASS =
  'karyaops-pin-label pointer-events-none absolute top-1/2 left-full z-10 ml-1 -translate-y-1/2 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-slate-700 shadow-md'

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
): string {
  const pulse =
    color === 'RED'
      ? '<span class="absolute size-12 rounded-full bg-rose-500/30 animate-ping"></span>'
      : ''
  const labelHtml = label
    ? `<span class="${PIN_LABEL_CLASS}">${escapeHtml(label)}</span>`
    : ''

  return `
    <div class="relative flex size-12 items-center justify-center">
      ${pulse}
      <span class="relative flex size-9 items-center justify-center rounded-full border-2 border-white shadow-md ${PIN_BG[color]}">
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
            html: buildPinHtml(project.pinColor, pinLabelText(project)),
            iconSize: [48, 48],
            iconAnchor: [24, 24],
          }),
        })),
    [projects],
  )

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      zoomControl={false}
      className="size-full"
    >
      <TileLayer
        url={TILE_URL}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains={['a', 'b', 'c', 'd']}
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
          zIndexOffset={selectedId === project.id ? 1000 : 0}
        />
      ))}
    </MapContainer>
  )
}
