import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  getNavigationForRole,
  getRoleHomePath,
} from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/types/auth'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const modules = getNavigationForRole(user.role)
  const homePath = getRoleHomePath(user.role)

  const handleLogout = () => {
    logout()
    toast.info('Anda telah keluar dari KaryaOps')
    navigate('/login', { replace: true })
  }

  const accountItems = [
    {
      label: 'Nama Lengkap',
      value: user.fullName,
      icon: UserRound,
      mono: false,
    },
    {
      label: 'Alamat Email',
      value: user.email,
      icon: Mail,
      mono: false,
    },
    {
      label: 'Peran Pengguna',
      value: ROLE_LABELS[user.role],
      icon: ShieldCheck,
      mono: false,
    },
    {
      label: 'ID Pengguna',
      value: user.id,
      icon: Layers,
      mono: true,
    },
  ]

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="flex flex-col gap-4 py-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar size="lg" className="size-16 border-2 border-indigo-200 bg-indigo-50">
              <AvatarFallback className="bg-indigo-50 text-lg font-semibold text-indigo-700">
                {getInitials(user.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {user.fullName}
                </h1>
                <span
                  className={cn(
                    'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    ROLE_BADGE_CLASSES[user.role],
                  )}
                >
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(homePath)}
              className="gap-2 border-slate-200 bg-white"
            >
              <ArrowLeft className="size-4" />
              Kembali
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="size-4" />
              Keluar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Informasi Akun
          </CardTitle>
          <CardDescription className="text-xs">
            Data akun Anda yang tersimpan di sistem KaryaOps (hanya baca).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {accountItems.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm">
                  <item.icon className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-medium break-words text-slate-900',
                      item.mono && 'font-mono text-xs',
                    )}
                  >
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
            Status akun:{' '}
            <span className="font-semibold text-slate-700">
              {user.isActive ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Perubahan data akun (nama, email, peran) saat ini dikelola oleh
            administrator sistem.
          </p>
        </CardContent>
      </Card>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Modul yang Dapat Diakses
          </CardTitle>
          <CardDescription className="text-xs">
            {modules.length} modul tersedia untuk peran{' '}
            {ROLE_LABELS[user.role]}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {modules.map((module) => (
              <button
                key={module.path}
                type="button"
                onClick={() => navigate(module.path)}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <module.icon className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-semibold text-slate-900">
                    {module.title}
                  </span>
                  <span className="text-xs leading-snug text-slate-500">
                    {module.description}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
