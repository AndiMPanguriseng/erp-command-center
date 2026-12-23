const RAW_CARTO_KEY = (import.meta.env.VITE_CARTO_API_KEY ?? '').trim()

// The env value may be a full URL with `?key=...`; extract the bare key.
export const CARTO_API_KEY =
  RAW_CARTO_KEY.match(/[?&]key=([^&]+)/)?.[1] ?? RAW_CARTO_KEY

export const CARTO_TILE_URL = `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png${
  CARTO_API_KEY ? `?key=${CARTO_API_KEY}` : ''
}`

export const CARTO_SUBDOMAINS = ['a', 'b', 'c', 'd']

export const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
