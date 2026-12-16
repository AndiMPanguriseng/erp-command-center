import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react'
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
        className="flex h-[92vh] max-w-6xl flex-col gap-0 overflow-hidden bg-slate-950 p-0 text-white ring-slate-800 sm:max-w-6xl"
      >
        <DialogTitle className="sr-only">Foto dokumentasi lapangan</DialogTitle>
        <DialogDescription className="sr-only">
          Pratinjau foto lapangan proyek {projectCode ?? ''} dalam layar penuh.
        </DialogDescription>

        <header className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
          <div className="min-w-0">
            {projectCode ? (
              <p className="font-mono text-xs font-bold text-indigo-300">
                {projectCode}
              </p>
            ) : null}
            <p className="truncate text-sm font-semibold text-slate-100">
              {active?.title ?? 'Foto Progres Lapangan'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setZoomed((value) => !value)}
              className="gap-1.5 bg-slate-800 text-white hover:bg-slate-700 hover:text-white"
            >
              {zoomed ? (
                <Minimize2 className="size-4" />
              ) : (
                <Maximize2 className="size-4" />
              )}
              {zoomed ? '150%' : '100%'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tutup pratinjau foto"
              onClick={() => onOpenChange(false)}
              className="bg-slate-800 text-white hover:bg-slate-700 hover:text-white"
            >
              <X className="size-4" />
            </Button>
          </div>
        </header>

        <main className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
          {active ? (
            <img
              src={active.url}
              alt={active.title ?? 'Dokumentasi lapangan'}
              className={cn(
                'max-h-full max-w-full rounded-md object-contain shadow-2xl transition-transform duration-200',
                zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in',
              )}
              onClick={() => setZoomed((value) => !value)}
            />
          ) : (
            <p className="text-sm text-slate-400">Tidak ada foto tersedia.</p>
          )}

          {hasMultiple ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Foto sebelumnya"
                onClick={() => move(-1)}
                className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 hover:text-white"
              >
                <ChevronLeft className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Foto berikutnya"
                onClick={() => move(1)}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 hover:text-white"
              >
                <ChevronRight className="size-5" />
              </Button>
            </>
          ) : null}
        </main>

        <footer className="flex flex-col gap-3 border-t border-slate-800 bg-slate-900/90 p-4">
          <p className="text-center text-xs text-slate-300">
            {active?.caption ?? 'Dokumentasi lapangan terverifikasi.'}
          </p>

          {hasMultiple ? (
            <div className="flex items-center justify-center gap-2 overflow-x-auto">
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
                    'size-14 shrink-0 overflow-hidden rounded border-2 transition-colors',
                    index === activeIndex
                      ? 'border-indigo-400'
                      : 'border-slate-700 opacity-70 hover:opacity-100',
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
