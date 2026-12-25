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

export function RepeatOrderPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link
          to="/sales"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Dashboard Sales
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
            <Zap className="size-6 text-indigo-600" />
            Repeat Order Cepat
          </h1>
          <p className="text-sm text-slate-500">
            Khusus klien retainer — ajukan SPK ulang tanpa membuat quotation
            baru dengan referensi tarif &amp; lokasi proyek terakhir.
          </p>
        </div>
      </header>

      <Card className="mx-auto w-full max-w-3xl border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Formulir Repeat Order Klien Retainer
          </CardTitle>
          <CardDescription className="text-xs">
            SPK akan diajukan ke Owner dengan status PENDING_APPROVAL.
          </CardDescription>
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
