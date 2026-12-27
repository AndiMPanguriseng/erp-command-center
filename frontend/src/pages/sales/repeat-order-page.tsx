import { ArrowLeft, Zap } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { RetainerSpkForm } from '@/components/sales/retainer-spk-form'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import { SERVICE_TYPE_BADGES, SERVICE_TYPE_LABELS } from '@/lib/status'
import { cn } from '@/lib/utils'

export function RepeatOrderPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link
          to="/sales"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Dashboard Sales
        </Link>
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
              <Zap className="size-6 text-sky-700" />
              Repeat Order Cepat
            </h1>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                SERVICE_TYPE_BADGES.PREVENTIVE_MAINTENANCE,
              )}
            >
              {SERVICE_TYPE_LABELS.PREVENTIVE_MAINTENANCE}
            </span>
          </div>
          <p className="text-sm text-slate-500">
            Khusus klien retainer — ajukan SPK ulang tanpa membuat quotation
            baru dengan referensi tarif, lokasi gedung, &amp; checklist PM
            terakhir.
          </p>
        </div>
      </header>

      <Card className="mx-auto w-full max-w-3xl border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-base font-semibold text-slate-900">
              Formulir Repeat Order Klien Retainer
            </CardTitle>
            <CardDescription className="text-xs">
              SPK akan diajukan ke Owner dengan status PENDING_APPROVAL.
            </CardDescription>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold',
              SERVICE_TYPE_BADGES.PREVENTIVE_MAINTENANCE,
            )}
          >
            Default: {SERVICE_TYPE_LABELS.PREVENTIVE_MAINTENANCE}
          </span>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <RetainerSpkForm
            mode="sales"
            initialClientId={searchParams.get('clientId') ?? undefined}
            onSuccess={() => {
              navigate('/sales/projects')
            }}
          />
          {user ? (
            <p className="text-center text-[11px] text-slate-400">
              Diajukan sebagai {user.fullName} ({user.email})
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
