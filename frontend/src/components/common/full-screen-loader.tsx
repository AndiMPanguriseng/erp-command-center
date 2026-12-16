import { Loader2 } from 'lucide-react'

export function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <Loader2 className="size-7 animate-spin text-indigo-600" />
        <p className="text-sm">Memuat sesi KaryaOps...</p>
      </div>
    </div>
  )
}
