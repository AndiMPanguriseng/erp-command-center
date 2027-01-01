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
        <h2 className="text-xl font-extrabold tracking-tight text-ink-primary">
          {route.title}
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          {route.description}
        </p>
      </header>

      <Card className="border-dashed">
        <CardHeader className="items-center gap-3 pb-2 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-sky-200 bg-sky-100/90 text-brand-cyan">
            <Icon className="size-7" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle>Modul sedang disiapkan</CardTitle>
            <CardDescription className="max-w-md text-sm leading-relaxed">
              Fondasi autentikasi dan Luminous Bento Glass shell sudah aktif.
              Halaman operasional ini akan dihubungkan ke endpoint nyata pada
              iterasi berikutnya.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 pb-6 text-center">
          <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-100/90 px-3.5 py-1 text-xs font-bold text-amber-900">
            <Construction className="size-3.5" />
            Menunggu sesi implementasi
          </div>
          <p className="font-mono text-[11px] font-semibold text-ink-muted">
            {route.path}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
