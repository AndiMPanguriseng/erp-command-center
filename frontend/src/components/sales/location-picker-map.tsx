import * as L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const TILE_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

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
    <div className={`overflow-hidden rounded-xl border border-slate-200 ${className}`}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={12}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={TILE_URL}
        />
        <ClickHandler onPick={onPick} />
        <Marker position={[latitude, longitude]} icon={PIN_ICON} />
      </MapContainer>
    </div>
  )
}
