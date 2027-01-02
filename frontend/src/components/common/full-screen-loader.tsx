import { Loader2 } from 'lucide-react'

export function FullScreenLoader() {
  return (
    <div className="ambient-canvas flex min-h-screen items-center justify-center p-4">
      <div className="glass-card flex flex-col items-center gap-3.5 rounded-3xl px-8 py-7 text-center">
        <div className="brand-grad flex size-12 items-center justify-center rounded-2xl text-white shadow-cta">
          <Loader2 className="size-6 animate-spin" />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-extrabold tracking-tight text-ink-primary">
            KaryaOps
          </p>
          <p className="text-xs font-medium text-ink-secondary">
            Memuat sesi KaryaOps...
          </p>
        </div>
      </div>
    </div>
  )
}
