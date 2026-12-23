import * as L from 'leaflet'
import { useEffect } from 'react'
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  CARTO_ATTRIBUTION,
  CARTO_SUBDOMAINS,
  CARTO_TILE_URL,
} from '@/lib/map-tiles'

const PIN_ICON = L.divIcon({
  className: '',
  html: '<div class="size-4 rounded-full border-2 border-white bg-indigo-600 shadow-md"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

function ClickHandler({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void
}) {
  useMapEvents({
    click(event) {
      onPick(
        Number(event.latlng.lat.toFixed(6)),
        Number(event.latlng.lng.toFixed(6)),
      )
    },
  })
  return null
}

function MapViewSync({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) {
  const map = useMap()

  useEffect(() => {
    // The map is often mounted inside a dialog; recompute size after layout.
    const timer = window.setTimeout(() => map.invalidateSize(), 200)
    return () => window.clearTimeout(timer)
  }, [map])

  useEffect(() => {
    map.panTo([latitude, longitude], { animate: true })
  }, [map, latitude, longitude])

  return null
}

export function LocationPickerMap({
  latitude,
  longitude,
  onPick,
  className = 'h-56 w-full',
}: {
  latitude: number
  longitude: number
  onPick: (latitude: number, longitude: number) => void
  className?: string
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-200 ${className}`}
    >
      <MapContainer
        center={[latitude, longitude]}
        zoom={12}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution={CARTO_ATTRIBUTION}
          url={CARTO_TILE_URL}
          subdomains={CARTO_SUBDOMAINS}
        />
        <ClickHandler onPick={onPick} />
        <MapViewSync latitude={latitude} longitude={longitude} />
        <Marker position={[latitude, longitude]} icon={PIN_ICON} />
      </MapContainer>
    </div>
  )
}
