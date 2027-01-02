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
  html: '<div class="size-4.5 rounded-full border-2 border-white shadow-md" style="background:linear-gradient(135deg,#0369A1 0%,#1D4ED8 100%);"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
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
      className={`bento-glass overflow-hidden rounded-2xl p-1 ${className}`}
    >
      <div className="h-full w-full overflow-hidden rounded-xl border border-slate-200/70">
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
    </div>
  )
}
