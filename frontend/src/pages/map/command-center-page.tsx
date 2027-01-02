import { Loader2, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { FullscreenPhotoViewer } from '@/components/common/fullscreen-photo-viewer'
import { CommandCenterMap } from '@/components/map/command-center-map'
import { CommandCenterVectorMap } from '@/components/map/command-center-vector-map'
import {
  AREA_PRESETS,
  MapFilterBar,
  type AreaKey,
  type MapRenderMode,
} from '@/components/map/map-filter-bar'
import { ProjectMapDrawerContent } from '@/components/map/project-map-drawer'
import { useMapProjectOptions, useMapProjects } from '@/hooks/use-command-center'
import { useSignedAttachmentUrls } from '@/hooks/use-attachments'
import { isStoragePath } from '@/lib/storage-path'
import {
  PIN_COLOR_DOTS,
  PIN_COLOR_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { MapFilters, MapPinColor, MapProject } from '@/types/map'
import type { ProjectStatus } from '@/types/projects'

const PIN_ORDER: MapPinColor[] = ['GREEN', 'AMBER', 'RED']

export function CommandCenterPage() {
  const [area, setArea] = useState<AreaKey>('ALL')
  const [status, setStatus] = useState<ProjectStatus | 'ALL'>('ALL')
  const [salesId, setSalesId] = useState('ALL')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [photoProject, setPhotoProject] = useState<MapProject | null>(null)
  const [mapMode, setMapMode] = useState<MapRenderMode>('leaflet')

  const photoSignedUrls = useSignedAttachmentUrls([photoProject?.latestPhotoUrl])
  const photoUrl =
    photoProject && isStoragePath(photoProject.latestPhotoUrl)
      ? photoSignedUrls[photoProject.latestPhotoUrl]
      : undefined

  const preset = AREA_PRESETS[area]

  const filters = useMemo<MapFilters>(
    () => ({
      province: preset.province,
      city: preset.city,
      status: status === 'ALL' ? undefined : status,
      salesId: salesId === 'ALL' ? undefined : salesId,
    }),
    [preset.province, preset.city, status, salesId],
  )

  const mapQuery = useMapProjects(filters)
  const optionsQuery = useMapProjectOptions()
  const projects = mapQuery.data ?? []
  const options = optionsQuery.data ?? []

  const selectedProject =
    projects.find((project) => project.id === selectedId) ?? null

  useEffect(() => {
    if (selectedId && !projects.some((project) => project.id === selectedId)) {
      setSelectedId(null)
      setMobileOpen(false)
    }
  }, [projects, selectedId])

  const pinCounts = useMemo(
    () =>
      PIN_ORDER.map((color) => ({
        color,
        count: projects.filter((project) => project.pinColor === color).length,
      })),
    [projects],
  )

  const handleSelect = (project: MapProject) => {
    setSelectedId(project.id)
    if (
      typeof window !== 'undefined' &&
      !window.matchMedia('(min-width: 1024px)').matches
    ) {
      setMobileOpen(true)
    }
  }

  const closeDrawer = () => {
    setSelectedId(null)
    setMobileOpen(false)
  }

  return (
    <div className="relative isolate z-10 h-[calc(100vh-7.25rem)] min-h-[580px] overflow-hidden rounded-3xl border border-white/95 bg-sky-50/70 shadow-glass">
      <div className="relative isolate z-0 size-full">
        {mapMode === 'leaflet' ? (
          <CommandCenterMap
            projects={projects}
            center={preset.center}
            zoom={preset.zoom}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        ) : (
          <CommandCenterVectorMap
            projects={projects}
            center={preset.center}
            zoom={preset.zoom}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        )}
      </div>

      <MapFilterBar
        area={area}
        onAreaChange={(nextArea) => {
          setArea(nextArea)
          closeDrawer()
        }}
        status={status}
        onStatusChange={(nextStatus) => {
          setStatus(nextStatus)
          closeDrawer()
        }}
        salesId={salesId}
        onSalesChange={(nextSales) => {
          setSalesId(nextSales)
          closeDrawer()
        }}
        projects={options}
        total={projects.length}
        mapMode={mapMode}
        onMapModeChange={setMapMode}
      />

      <div className="bento-glass pointer-events-auto absolute bottom-3.5 left-3.5 z-20 flex flex-wrap items-center gap-2 rounded-full px-3.5 py-2 shadow-rail">
        {pinCounts.map((entry) => {
          const pillTone =
            entry.color === 'GREEN'
              ? 'bg-emerald-100/90 text-emerald-800 border-emerald-200'
              : entry.color === 'AMBER'
                ? 'bg-amber-100/90 text-amber-900 border-amber-200'
                : 'bg-rose-100/90 text-rose-800 border-rose-200'

          return (
            <div
              key={entry.color}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                pillTone,
              )}
            >
              <span
                className={cn(
                  'size-2 rounded-full',
                  PIN_COLOR_DOTS[entry.color],
                )}
              />
              <span>{PIN_COLOR_LABELS[entry.color]}</span>
              <span className="font-mono font-bold tabular-nums">
                ({entry.count})
              </span>
            </div>
          )
        })}
      </div>

      {mapQuery.isLoading ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-sky-50/40 backdrop-blur-[2px]">
          <div className="bento-glass flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-bold text-ink-primary shadow-rail">
            <Loader2 className="size-4 animate-spin text-brand-cyan" />
            Memuat peta proyek...
          </div>
        </div>
      ) : null}

      {mapQuery.isError ? (
        <div className="bento-glass absolute inset-x-4 top-20 z-30 flex items-center justify-between gap-3 rounded-2xl border-rose-200 bg-rose-50/95 p-3.5 shadow-rail">
          <div>
            <p className="text-sm font-bold text-sem-danger">
              Gagal memuat peta proyek
            </p>
            <p className="text-xs text-rose-700">
              Terjadi kendala saat menghubungi server. Coba lagi.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => mapQuery.refetch()}
            className="shrink-0 gap-2 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
          >
            <RefreshCw className="size-4" />
            Coba lagi
          </Button>
        </div>
      ) : null}

      {selectedProject ? (
        <aside className="bento-glass absolute top-3.5 right-3.5 bottom-3.5 z-20 hidden w-[420px] max-w-[calc(100%-1.75rem)] flex-col overflow-hidden rounded-3xl bg-white/88 shadow-rail lg:flex">
          <ProjectMapDrawerContent
            project={selectedProject}
            onClose={closeDrawer}
            onViewPhoto={setPhotoProject}
          />
        </aside>
      ) : null}

      {selectedProject ? (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="right"
            showCloseButton={false}
            className="w-full border-l-white/90 bg-white/94 p-0 backdrop-blur-2xl sm:max-w-md"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Detail Proyek pada Peta</SheetTitle>
              <SheetDescription>
                Ringkasan progres, tim, dan finansial proyek terpilih.
              </SheetDescription>
            </SheetHeader>
            <ProjectMapDrawerContent
              project={selectedProject}
              onClose={closeDrawer}
              onViewPhoto={setPhotoProject}
            />
          </SheetContent>
        </Sheet>
      ) : null}

      <FullscreenPhotoViewer
        open={Boolean(photoProject)}
        onOpenChange={(open) => {
          if (!open) {
            setPhotoProject(null)
          }
        }}
        projectCode={photoProject?.projectCode}
        photos={
          photoProject && photoUrl
            ? [
                {
                  url: photoUrl,
                  title: `Foto Progres ${photoProject.projectCode}`,
                  caption: `${photoProject.clientName} • ${photoProject.city ?? '-'} • Progres ${photoProject.progressPercent}%`,
                },
              ]
            : []
        }
      />
    </div>
  )
}
