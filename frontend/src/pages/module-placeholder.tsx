import { Construction } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { AppRoute } from '@/config/navigation'

export function ModulePlaceholder({ route }: { route: AppRoute }) {
  const Icon = route.icon

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {route.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          {route.description}
        </p>
      </header>

      <Card className="border border-dashed border-slate-300 bg-white shadow-none">
        <CardHeader className="items-center gap-3 pb-2 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Icon className="size-7" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base font-semibold text-slate-900">
              Modul sedang disiapkan
            </CardTitle>
            <CardDescription className="max-w-md text-sm leading-relaxed">
              Fondasi autentikasi dan layout sudah aktif. Halaman operasional
              ini akan dihubungkan ke endpoint nyata pada sesi frontend
              berikutnya.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 pb-8 text-center">
          <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
            <Construction className="size-3.5" />
            Menunggu sesi implementasi
          </div>
          <p className="font-mono text-[11px] font-semibold text-slate-400">
            {route.path}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
