import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Gauge,
  HardHat,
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
    title: 'RAB/BOQ hingga Checklist Teknis MEP',
    description:
      'Satu ID SPK menghubungkan RAB Sales, Kontrak, daftar unit & checklist Chiller/AHU/VRV, hingga penagihan termin.',
  },
  {
    icon: TrendingUp,
    title: 'Kontrol Burn-Rate & Margin Real-Time',
    description:
      'Deteksi dini serapan sparepart, freon, dan subkon terhadap estimasi biaya sebelum profit proyek tergerus.',
  },
  {
    icon: ShieldCheck,
    title: 'Gerbang Approval & Command Map',
    description:
      'Pantau proyek instalasi dan kontrak Preventive Maintenance di seluruh kota lengkap dengan foto Before/After & audit.',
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
    label: 'Teknisi Lapangan',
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
    <div className="grid min-h-screen bg-slate-100/80 lg:grid-cols-2">
      <section
        aria-label="Tentang KaryaOps"
        className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-sky-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-cyan-500/10 blur-3xl"
        />

        <header className="relative flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-400">
            <Gauge className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight">KaryaOps</span>
            <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              PT KaryaOps Teknik Nusantara
            </span>
          </div>
        </header>

        <div className="relative flex max-w-lg flex-col gap-8">
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-semibold tracking-widest text-sky-400 uppercase">
              MEP &amp; HVAC Engineering Command Center
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-balance xl:text-4xl">
              Kendali penuh proyek instalasi &amp; preventive maintenance gedung
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-300">
              Hubungkan tim Sales, Owner, Teknisi Lapangan, dan Finance dalam
              satu sistem operasional yang presisi dan teraudit.
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-sky-400">
                  <benefit.icon className="size-4.5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-bold text-white">
                    {benefit.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <footer className="relative flex items-center justify-between gap-4 border-t border-slate-800 pt-4 text-xs text-slate-400">
          <span>&copy; 2026 PT KaryaOps Teknik Nusantara</span>
          <span className="font-semibold text-sky-400">
            MEP &amp; HVAC B2B Suite
          </span>
        </footer>
      </section>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="flex w-full max-w-md flex-col gap-5">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex size-10 items-center justify-center rounded-lg bg-slate-950 text-sky-400">
              <Gauge className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-slate-900">
                KaryaOps
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                MEP &amp; HVAC Command Center
              </span>
            </div>
          </div>

          <section
            aria-labelledby="login-heading"
            className="flex flex-col gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
          >
            <header className="flex flex-col gap-1">
              <h2
                id="login-heading"
                className="text-2xl font-bold tracking-tight text-slate-900"
              >
                Masuk ke Command Center
              </h2>
              <p className="text-sm text-slate-500">
                Masukkan email dan kata sandi kerja untuk membuka ruang kerja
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
                  placeholder="nama@karyaops.id"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  className="h-11 rounded-lg border-slate-300 px-3 text-sm focus-visible:border-sky-600 focus-visible:ring-sky-600/20"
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
                    className="h-11 rounded-lg border-slate-300 pr-11 pl-3 text-sm focus-visible:border-sky-600 focus-visible:ring-sky-600/20"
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
                className="mt-1 h-11 w-full gap-2 bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800"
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
              className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm"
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
                      'flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors',
                      selectedDemo === account.email
                        ? 'border-sky-600 bg-sky-50 text-sky-800'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50/60',
                    )}
                  >
                    <account.icon className="size-3.5 text-sky-700" />
                    <span className="truncate">{account.label}</span>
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
