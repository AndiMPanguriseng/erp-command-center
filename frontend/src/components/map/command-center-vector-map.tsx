import * as maplibregl from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useRef } from 'react'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  PIN_LABEL_CLASS,
  PIN_LABEL_MIN_ZOOM,
  buildPinHtml,
  pinLabelText,
} from '@/components/map/command-center-map'
import type { MapProject } from '@/types/map'

maplibregl.setWorkerUrl(maplibreWorkerUrl)

const RAW_CARTO_KEY = (
  import.meta.env.VITE_CARTO_API_KEY ?? ''
).trim()
const CARTO_API_KEY =
  RAW_CARTO_KEY.match(/[?&]key=([^&]+)/)?.[1] ?? RAW_CARTO_KEY

const VECTOR_STYLE_URL = /^https?:\/\//.test(RAW_CARTO_KEY)
  ? RAW_CARTO_KEY
  : `https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json?key=${CARTO_API_KEY}`

export function CommandCenterVectorMap({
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
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Array<{ project: MapProject; marker: maplibregl.Marker }>>([])
  const labelSyncsRef = useRef<Array<() => void>>([])
  const onSelectRef = useRef(onSelect)
  const didMountFlyRef = useRef(false)
  const initialCenterRef = useRef(center)
  const initialZoomRef = useRef(zoom)

  onSelectRef.current = onSelect

  useEffect(() => {
    if (!containerRef.current) {
      return
    }

    const [lat, lng] = initialCenterRef.current
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: VECTOR_STYLE_URL,
      center: [lng, lat],
      zoom: initialZoomRef.current,
    })
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right',
    )
    mapRef.current = map

    const syncLabels = () => {
      labelSyncsRef.current.forEach((sync) => sync())
    }
    map.on('zoom', syncLabels)

    const resizeTimer = window.setTimeout(() => map.resize(), 200)

    return () => {
      window.clearTimeout(resizeTimer)
      map.off('zoom', syncLabels)
      labelSyncsRef.current = []
      markersRef.current = []
      mapRef.current = null
      map.remove()
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) {
      return
    }

    if (!didMountFlyRef.current) {
      didMountFlyRef.current = true
      return
    }

    const [lat, lng] = center
    map.flyTo({ center: [lng, lat], zoom, duration: 1500 })
  }, [center, zoom])

  useEffect(() => {
    const map = mapRef.current
    if (!map) {
      return
    }

    markersRef.current.forEach(({ marker }) => marker.remove())
    markersRef.current = []
    labelSyncsRef.current = []

    markersRef.current = projects
      .filter(
        (project) =>
          typeof project.latitude === 'number' &&
          typeof project.longitude === 'number',
      )
      .map((project) => {
        const element = document.createElement('div')
        element.className = 'karyaops-pin cursor-pointer border-0 bg-transparent'
        element.title = `${project.projectCode} • ${project.clientName}`
        element.innerHTML = buildPinHtml(project.pinColor)

        const label = document.createElement('span')
        label.className = `${PIN_LABEL_CLASS} transition-opacity duration-150`
        label.textContent = pinLabelText(project)
        label.style.opacity = '0'
        element.appendChild(label)

        let hovered = false
        const syncLabel = () => {
          label.style.opacity =
            hovered || map.getZoom() >= PIN_LABEL_MIN_ZOOM ? '1' : '0'
        }
        element.addEventListener('mouseenter', () => {
          hovered = true
          syncLabel()
        })
        element.addEventListener('mouseleave', () => {
          hovered = false
          syncLabel()
        })
        labelSyncsRef.current.push(syncLabel)
        syncLabel()

        element.addEventListener('click', () => onSelectRef.current(project))
        const marker = new maplibregl.Marker({ element, anchor: 'center' })
          .setLngLat([project.longitude as number, project.latitude as number])
          .addTo(map)

        return { project, marker }
      })
  }, [projects])

  useEffect(() => {
    markersRef.current.forEach(({ project, marker }) => {
      const el = marker.getElement()
      const isSelected = project.id === selectedId
      el.style.zIndex = isSelected ? '20' : ''
      const label = el.querySelector<HTMLElement>('.karyaops-pin-label')
      if (label && mapRef.current) {
        label.style.opacity =
          isSelected || mapRef.current.getZoom() >= PIN_LABEL_MIN_ZOOM
            ? '1'
            : '0'
      }
    })
  }, [selectedId, projects])

  return <div ref={containerRef} className="size-full bg-sky-50" />
}
