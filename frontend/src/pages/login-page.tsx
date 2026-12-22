import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  HardHat,
  Layers,
  Loader2,
  Network,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { FullScreenLoader } from '@/components/common/full-screen-loader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getRoleHomePath } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { getApiErrorMessage } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Role } from '@/types/auth'

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
})

type LoginFormValues = z.infer<typeof loginSchema>

const BENEFITS = [
  {
    icon: Network,
    title: 'Alur SPK Terintegrasi',
    description:
      'Satu kode SPK mengalir otomatis dari deal Sales hingga laporan lapangan dan penagihan.',
  },
  {
    icon: TrendingUp,
    title: 'Kontrol Margin Real-Time',
    description:
      'Pantau estimasi vs realisasi profit serta klaim biaya sebelum anggaran jebol.',
  },
  {
    icon: ShieldCheck,
    title: 'Gerbang Approval & Audit Ketat',
    description:
      'Setiap kontrak, SPK, dan struk pengeluaran tercatat lengkap beserta jejak audit.',
  },
]

const DEMO_ACCOUNTS: {
  role: Role
  label: string
  email: string
  icon: typeof HardHat
}[] = [
  {
    role: 'OWNER',
    label: 'Owner',
    email: 'owner@karyaops.id',
    icon: ShieldCheck,
  },
  {
    role: 'SALES',
    label: 'Sales',
    email: 'sales@karyaops.id',
    icon: TrendingUp,
  },
  {
    role: 'FIELD_STAFF',
    label: 'Staf Lapangan',
    email: 'field@karyaops.id',
    icon: HardHat,
  },
  {
    role: 'FINANCE',
    label: 'Finance',
    email: 'finance@karyaops.id',
    icon: ReceiptText,
  },
]

const DEMO_PASSWORD = 'password123'

// Demo credentials are seeded test data; keep them out of production builds.
const DEMO_LOGIN_ENABLED = import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true'

export function LoginPage() {
  const { login, isAuthenticated, isLoading, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  if (isLoading) {
    return <FullScreenLoader />
  }

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  const fillDemoAccount = (email: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', DEMO_PASSWORD, { shouldValidate: true })
    setSelectedDemo(email)
    setSubmitError(null)
  }

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null)
    try {
      const authenticatedUser = await login(values.email, values.password)
      toast.success(`Selamat datang, ${authenticatedUser.fullName}`)

      const rawFrom = (
        location.state as { from?: { pathname?: string } } | null
      )?.from?.pathname
      // Only follow internal paths; "//host" would leave the app.
      const from =
        rawFrom && rawFrom.startsWith('/') && !rawFrom.startsWith('//')
          ? rawFrom
          : null

      navigate(from ?? getRoleHomePath(authenticatedUser.role), {
        replace: true,
      })
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Email atau kata sandi salah. Periksa kembali kredensial Anda.',
      )
      setSubmitError(message)
      toast.error(message)
    }
  }

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <section
        aria-label="Tentang KaryaOps"
        className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-indigo-400/20 blur-3xl"
        />

        <header className="relative flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-white/25 bg-white/15">
            <Layers className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold">KaryaOps</span>
            <span className="text-[11px] font-semibold tracking-wide text-indigo-100/80">
              Mini-ERP &amp; Command Center
            </span>
          </div>
        </header>

        <div className="relative flex max-w-lg flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-balance xl:text-4xl">
              Satu data, satu kebenaran, untuk seluruh tim lapangan Anda
            </h1>
            <p className="text-[15px] leading-relaxed text-indigo-100/85">
              Hubungkan Sales, Owner, Staf Lapangan, dan Finance dalam satu alur
              SPK yang transparan dan terukur.
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/15">
                  <benefit.icon className="size-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-bold">{benefit.title}</h2>
                  <p className="text-xs leading-relaxed text-indigo-100/80">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <footer className="relative flex items-center justify-between gap-4 border-t border-white/20 pt-4 text-xs text-indigo-100/75">
          <span>&copy; 2026 KaryaOps Indonesia</span>
          <span className="font-semibold text-indigo-100/85">
            B2B Field-Service ERP
          </span>
        </footer>
      </section>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="flex w-full max-w-md flex-col gap-5">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900">
                KaryaOps
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Mini-ERP &amp; Command Center
              </span>
            </div>
          </div>

          <section
            aria-labelledby="login-heading"
            className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <header className="flex flex-col gap-1">
              <h2
                id="login-heading"
                className="text-2xl font-bold tracking-tight text-slate-900"
              >
                Masuk ke Akun Anda
              </h2>
              <p className="text-sm text-slate-500">
                Masukkan email dan kata sandi kerja untuk membuka dashboard
                peran Anda.
              </p>
            </header>

            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-700"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold">
                    Gagal masuk ke KaryaOps
                  </span>
                  <span className="text-xs leading-relaxed">{submitError}</span>
                </div>
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email" className="text-slate-700">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nama@perusahaan.co.id"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  className="h-11 rounded-lg border-slate-300 px-3 text-sm focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="text-xs font-medium text-rose-600">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="password" className="text-slate-700">
                    Kata Sandi
                  </Label>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Lupa kata sandi? Hubungi admin
                  </span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    className="h-11 rounded-lg border-slate-300 pr-11 pl-3 text-sm focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs font-medium text-rose-600">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 h-11 w-full gap-2 bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ArrowRight className="size-4" />
                )}
                {isSubmitting ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>
          </section>

          {DEMO_LOGIN_ENABLED ? (
          <section
            aria-label="Akun Demo"
            className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Akun Demo
              </span>
              <span className="text-[11px] text-slate-500">
                Klik peran untuk isi otomatis
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => fillDemoAccount(account.email)}
                  className={cn(
                    'flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors',
                    selectedDemo === account.email
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60',
                  )}
                >
                  <account.icon className="size-3.5 text-indigo-600" />
                  {account.label}
                </button>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              Semua akun demo memakai kata sandi{' '}
              <span className="font-mono font-semibold text-slate-700">
                {DEMO_PASSWORD}
              </span>{' '}
              dari data seeder.
            </p>
          </section>
          ) : null}
        </div>
      </main>
    </div>
  )
}
