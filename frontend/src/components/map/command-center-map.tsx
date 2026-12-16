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

const TILE_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

const PIN_BG: Record<MapPinColor, string> = {
  GREEN: 'bg-emerald-500',
  AMBER: 'bg-amber-500',
  RED: 'bg-rose-600',
}

function buildPinHtml(color: MapPinColor): string {
  const pulse =
    color === 'RED'
      ? '<span class="absolute size-12 rounded-full bg-rose-500/30 animate-ping"></span>'
      : ''

  return `
    <div class="relative flex size-12 items-center justify-center">
      ${pulse}
      <span class="relative flex size-9 items-center justify-center rounded-full border-2 border-white shadow-md ${PIN_BG[color]}">
        <span class="size-2 rounded-full bg-white"></span>
      </span>
    </div>
  `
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
            html: buildPinHtml(project.pinColor),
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
