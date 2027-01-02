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
      <header className="bento-glass flex flex-col gap-2.5 rounded-3xl p-5">
        <Link
          to="/sales"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-ink-secondary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Sales Pipeline
        </Link>
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink-primary">
              <span className="flex size-9 items-center justify-center rounded-2xl brand-grad text-white shadow-cta">
                <Zap className="size-5" />
              </span>
              Repeat Order Cepat — Klien Retainer
            </h1>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                SERVICE_TYPE_BADGES.PREVENTIVE_MAINTENANCE,
              )}
            >
              {SERVICE_TYPE_LABELS.PREVENTIVE_MAINTENANCE}
            </span>
          </div>
          <p className="text-sm text-ink-secondary">
            Ajukan SPK Preventive Maintenance langsung tanpa mengulang Quotation
            &amp; Kontrak — lengkap dengan referensi tarif, lokasi gedung, &amp;
            checklist PM terakhir.
          </p>
        </div>
      </header>

      <Card className="mx-auto w-full max-w-4xl">
        <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-slate-200/70">
          <div className="flex flex-col gap-1">
            <CardTitle>Formulir Repeat Order Klien Retainer</CardTitle>
            <CardDescription>
              SPK akan diajukan ke Owner dengan status PENDING_APPROVAL.
            </CardDescription>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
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
            <p className="text-center text-[11px] font-medium text-ink-muted">
              Diajukan sebagai{' '}
              <span className="font-semibold text-ink-secondary">
                {user.fullName}
              </span>{' '}
              ({user.email})
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
