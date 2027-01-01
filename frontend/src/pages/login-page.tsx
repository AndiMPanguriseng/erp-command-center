import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Network,
} from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { FullScreenLoader } from '@/components/common/full-screen-loader'
import { FieldError } from '@/components/forms/field-error'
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

const DEMO_ACCOUNTS: {
  role: Role
  label: string
  email: string
}[] = [
  {
    role: 'OWNER',
    label: 'Owner • Budi S.',
    email: 'owner@karyaops.id',
  },
  {
    role: 'SALES',
    label: 'Sales • Rina W.',
    email: 'sales@karyaops.id',
  },
  {
    role: 'FINANCE',
    label: 'Finance • Dewi K.',
    email: 'finance@karyaops.id',
  },
  {
    role: 'FIELD_STAFF',
    label: 'Teknisi • Andi P.',
    email: 'field@karyaops.id',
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
    <div className="ambient-canvas flex min-h-screen items-center justify-center p-6 text-ink-primary lg:p-12">
      <main className="grid w-full max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column (7 cols): Editorial Brand Showcase & 3 Floating Glass Mini-Previews */}
        <section
          aria-label="Tentang KaryaOps"
          className="flex flex-col gap-7 lg:col-span-7"
        >
          <div className="glass-mini inline-flex items-center gap-3 self-start rounded-full px-3.5 py-2">
            <div className="brand-grad flex size-8 items-center justify-center rounded-full text-white shadow-cta">
              <Network className="size-[17px]" />
            </div>
            <span className="text-sm font-bold tracking-tight text-ink-primary">
              PT KaryaOps Teknik Nusantara
            </span>
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
              MEP &amp; HVAC
            </span>
          </div>

          <div className="flex max-w-xl flex-col gap-4">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink-primary sm:text-4xl lg:text-[42px]">
              Kendali Penuh Operasional MEP &amp; HVAC dalam Satu Layar
            </h1>
            <p className="text-base leading-relaxed text-ink-secondary lg:text-[17px]">
              Single Source of Truth dari penyusunan RAB, persetujuan Kontrak
              &amp; SPK, progres teknisi lapangan, hingga profit riil proyek
              secara real-time.
            </p>
          </div>

          {/* 3 Floating Translucent Glass Mini-Preview Bento Widgets */}
          <div className="hidden max-w-2xl grid-cols-1 gap-4 pt-1 sm:grid sm:grid-cols-2">
            {/* Widget 1: Mini Map Pin Card */}
            <div className="glass-mini flex items-center gap-3.5 rounded-2xl p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-sky-100/90 text-brand-cyan">
                <MapPin className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-muted">
                  Command Center Map
                </p>
                <p className="truncate text-sm font-bold text-ink-primary">
                  6 Proyek Aktif • Makassar, Jakarta, Surabaya
                </p>
              </div>
            </div>

            {/* Widget 2: Mini Metric Glass Card */}
            <div className="glass-mini flex items-center justify-between gap-3 rounded-2xl p-4">
              <div>
                <p className="text-xs font-semibold text-ink-muted">
                  Profit Riil Bulan Ini
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-ink-primary tabular-nums">
                  Rp 642.500.000
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-800 tabular-nums">
                +14,2%
              </span>
            </div>

            {/* Widget 3: Mini Checklist Pill */}
            <div className="glass-mini flex items-center justify-between gap-3 rounded-full px-5 py-3 sm:col-span-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <BadgeCheck className="size-5 shrink-0 text-sem-success" />
                <span className="truncate text-sm font-semibold text-ink-primary">
                  Checklist Chiller &amp; AHU • Hotel Claro Makassar
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-sky-100 px-3 py-1 font-mono text-xs font-semibold text-sky-800 tabular-nums">
                18/20 Selesai
              </span>
            </div>
          </div>
        </section>

        {/* Right Column (5 cols): Elevated Frosted Glass Login Card */}
        <section
          aria-labelledby="login-heading"
          className="flex justify-center lg:col-span-5 lg:justify-end"
        >
          <div className="glass-card flex w-full max-w-[440px] flex-col gap-6 rounded-3xl p-7 sm:p-8">
            <div>
              <h2
                id="login-heading"
                className="text-2xl font-extrabold tracking-tight text-ink-primary"
              >
                Masuk ke KaryaOps
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Gunakan akun perusahaan Anda untuk mengakses workspace.
              </p>
            </div>

            {submitError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/95 p-3.5 text-rose-800"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-sem-danger" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold">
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
                <Label
                  htmlFor="email"
                  className="text-xs font-semibold text-ink-primary"
                >
                  Email Perusahaan
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="owner@karyaops.id"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  className="h-11 rounded-xl border-slate-200/90 bg-white/85 px-3.5 text-sm"
                  {...register('email')}
                />
                <FieldError message={errors.email?.message} />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="password"
                    className="text-xs font-semibold text-ink-primary"
                  >
                    Kata Sandi
                  </Label>
                  <span className="text-[11px] font-medium text-ink-muted">
                    Lupa sandi? Hubungi admin
                  </span>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Masukkan kata sandi"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    className="h-11 rounded-xl border-slate-200/90 bg-white/85 pr-11 pl-3.5 text-sm"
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
                    className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink-primary"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <FieldError message={errors.password?.message} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="brand-grad mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white shadow-cta transition-opacity hover:opacity-95 disabled:pointer-events-none disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                <span>
                  {isSubmitting ? 'Memproses...' : 'Masuk ke Workspace'}
                </span>
                {!isSubmitting ? <ArrowRight className="size-4" /> : null}
              </button>
            </form>

            {/* Quick Role Switcher Demo Chips (strictly guarded by VITE_ENABLE_DEMO_LOGIN) */}
            {DEMO_LOGIN_ENABLED ? (
              <div className="flex flex-col gap-2.5 border-t border-slate-200/70 pt-4">
                <p className="text-center text-xs font-medium text-ink-muted">
                  Akses berbasis peran (Demo Cepat):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((account) => {
                    const active = selectedDemo === account.email
                    return (
                      <button
                        key={account.role}
                        type="button"
                        onClick={() => fillDemoAccount(account.email)}
                        className={cn(
                          'truncate rounded-full border px-3 py-2 text-xs font-semibold transition-colors',
                          active
                            ? 'border-sky-200 bg-sky-100 text-sky-900'
                            : 'border-slate-200 bg-white/80 text-ink-primary hover:border-brand-cyan hover:bg-sky-50/60',
                        )}
                      >
                        {account.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  )
}
