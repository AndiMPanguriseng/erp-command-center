import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export interface ViewerPhoto {
  url: string
  title?: string
  caption?: string
}

export function FullscreenPhotoViewer({
  open,
  onOpenChange,
  photos,
  initialIndex = 0,
  projectCode,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  photos: ViewerPhoto[]
  initialIndex?: number
  projectCode?: string
}) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    if (open) {
      setActiveIndex(
        Math.min(Math.max(initialIndex, 0), Math.max(photos.length - 1, 0)),
      )
      setZoomed(false)
    }
  }, [open, initialIndex, photos.length])

  const active = photos[activeIndex]
  const hasMultiple = photos.length > 1

  const move = (direction: -1 | 1) => {
    setZoomed(false)
    setActiveIndex((current) => {
      const next = current + direction
      if (next < 0) {
        return photos.length - 1
      }
      if (next >= photos.length) {
        return 0
      }
      return next
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex h-[92vh] max-w-6xl flex-col gap-0 overflow-hidden rounded-3xl border border-white/15 bg-slate-950/92 p-0 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-2xl sm:max-w-6xl"
      >
        <DialogTitle className="sr-only">Foto dokumentasi lapangan</DialogTitle>
        <DialogDescription className="sr-only">
          Pratinjau foto lapangan proyek {projectCode ?? ''} dalam layar penuh.
        </DialogDescription>

        <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900/75 px-5 py-3.5 backdrop-blur-xl">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {projectCode ? (
                <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                  {projectCode}
                </span>
              ) : null}
              {hasMultiple ? (
                <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                  {activeIndex + 1} / {photos.length}
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 truncate text-sm font-bold text-white">
              {active?.title ?? 'Foto Progres Lapangan'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setZoomed((value) => !value)}
              className="gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20 hover:text-white"
            >
              {zoomed ? (
                <Minimize2 className="size-4" />
              ) : (
                <Maximize2 className="size-4" />
              )}
              <span className="font-mono tabular-nums">
                {zoomed ? '150%' : '100%'}
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tutup pratinjau foto"
              onClick={() => onOpenChange(false)}
              className="rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <X className="size-4" />
            </Button>
          </div>
        </header>

        <main className="relative flex flex-1 items-center justify-center overflow-hidden p-5">
          {active ? (
            <img
              src={active.url}
              alt={active.title ?? 'Dokumentasi lapangan'}
              className={cn(
                'max-h-full max-w-full rounded-2xl object-contain shadow-2xl transition-transform duration-200',
                zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in',
              )}
              onClick={() => setZoomed((value) => !value)}
            />
          ) : (
            <p className="text-sm font-medium text-slate-400">
              Tidak ada foto tersedia.
            </p>
          )}

          {hasMultiple ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Foto sebelumnya"
                onClick={() => move(-1)}
                className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full border border-white/15 bg-slate-900/75 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
              >
                <ChevronLeft className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Foto berikutnya"
                onClick={() => move(1)}
                className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full border border-white/15 bg-slate-900/75 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
              >
                <ChevronRight className="size-5" />
              </Button>
            </>
          ) : null}
        </main>

        <footer className="flex flex-col gap-3 border-t border-white/10 bg-slate-900/75 px-5 py-4 backdrop-blur-xl">
          <p className="text-center text-xs font-medium text-slate-200">
            {active?.caption ?? 'Dokumentasi lapangan terverifikasi.'}
          </p>

          {hasMultiple ? (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-0.5">
              {photos.map((photo, index) => (
                <button
                  key={`${photo.url}-${index}`}
                  type="button"
                  aria-label={photo.title ?? `Foto ${index + 1}`}
                  onClick={() => {
                    setActiveIndex(index)
                    setZoomed(false)
                  }}
                  className={cn(
                    'size-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all',
                    index === activeIndex
                      ? 'scale-105 border-sky-400 shadow-cta'
                      : 'border-white/15 opacity-65 hover:opacity-100',
                  )}
                >
                  <img
                    src={photo.url}
                    alt={photo.title ?? `Foto ${index + 1}`}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </footer>
      </DialogContent>
    </Dialog>
  )
}
