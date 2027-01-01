import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LogOut,
  Monitor,
  ShieldCheck,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getNavigationForRole, getRoleHomePath } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { cn } from '@/lib/utils'
import { ROLE_LABELS, type Role } from '@/types/auth'

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  OWNER: [
    'Approval Kontrak (Gerbang 1) & SPK (Gerbang 2)',
    'Akses penuh Peta Command Center & detail proyek',
    'Audit Trail & Ringkasan Keuangan eksekutif',
  ],
  SALES: [
    'Kelola Sales Pipeline & Master Klien (Baru / Retainer)',
    'Susun Quotation RAB/BOQ + PPN 11% & ajukan Kontrak',
    'Unggah Kontrak bertanda tangan & ajukan SPK / Repeat Order',
  ],
  FINANCE: [
    'Verifikasi & approval klaim biaya lapangan + serapan budget',
    'Terbitkan Invoice Termin (DP / Progres / Pelunasan) & Print A4',
    'Catat pembayaran, pantau Piutang AR & analisis Profit Proyek',
  ],
  FIELD_STAFF: [
    'Pantau tugas SPK aktif, lokasi Google Maps & kontak PIC',
    'Update progres fisik, checklist MEP & foto Before/After',
    'Ajukan klaim biaya operasional lapangan beserta foto struk',
  ],
}

export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const modules = getNavigationForRole(user.role)
  const homePath = getRoleHomePath(user.role)
  const permissions = ROLE_PERMISSIONS[user.role]

  const handleLogout = () => {
    logout()
    toast.info('Anda telah keluar dari KaryaOps')
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto flex w-full max-w-[880px] flex-col gap-5 py-1">
      {/* Main 2-Column Bento Profile & Session Security */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Left Card: Identity */}
        <section className="bento-glass flex flex-col items-center justify-between gap-4 rounded-3xl p-7 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="brand-grad rounded-full p-1 shadow-cta">
              <Avatar className="size-24 border-4 border-white">
                <AvatarFallback className="text-2xl font-extrabold">
                  {getInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink-primary">
                {user.fullName}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-ink-secondary">
                {user.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-extrabold',
                  ROLE_BADGE_CLASSES[user.role],
                )}
              >
                {ROLE_LABELS[user.role].toUpperCase()}
              </span>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                  user.isActive
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-800',
                )}
              >
                <span
                  className={cn(
                    'size-2 rounded-full',
                    user.isActive ? 'bg-sem-success' : 'bg-sem-danger',
                  )}
                />
                {user.isActive ? 'Akun Aktif' : 'Akun Nonaktif'}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-1.5 border-t border-slate-200/70 pt-3.5 text-xs text-ink-muted">
            <p className="font-medium">PT KaryaOps Teknik Nusantara</p>
            <p className="font-mono text-[11px] text-ink-muted">
              ID: {user.id}
            </p>
          </div>
        </section>

        {/* Right Card: Session Security & Permissions */}
        <section className="bento-glass flex flex-col justify-between gap-5 rounded-3xl p-7">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand-cyan" />
              <h2 className="text-base font-extrabold tracking-tight text-ink-primary">
                Keamanan Sesi &amp; Akses
              </h2>
            </div>

            <ul className="flex flex-col gap-2 text-xs text-ink-secondary">
              {permissions.map((permission) => (
                <li key={permission} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sem-success" />
                  <span>{permission}</span>
                </li>
              ))}
            </ul>

            <div className="mt-1 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white/85 p-3.5 text-xs">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-brand-cyan">
                <Monitor className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-ink-primary">
                  Sesi Aktif Saat Ini
                </p>
                <p className="mt-0.5 truncate text-ink-muted">
                  Bearer JWT Terverifikasi • Workspace {ROLE_LABELS[user.role]}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate(homePath)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white text-xs font-bold text-ink-primary transition-colors hover:border-brand-cyan/40 hover:bg-sky-50/70 hover:text-brand-cyan"
            >
              <ArrowLeft className="size-4" />
              <span>Kembali ke Dashboard</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 text-xs font-bold text-rose-800 transition-colors hover:bg-rose-100"
            >
              <LogOut className="size-4" />
              <span>Keluar dari Perangkat Ini</span>
            </button>
          </div>
        </section>
      </div>

      {/* Bottom Bento Card: Accessible Role Modules */}
      <section className="bento-glass flex flex-col gap-4 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-ink-primary">
              Modul yang Dapat Diakses
            </h3>
            <p className="text-xs text-ink-secondary">
              {modules.length} modul aktif untuk peran {ROLE_LABELS[user.role]}.
              Perubahan data akun dikelola oleh administrator sistem.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {modules.map((module) => (
            <button
              key={module.path}
              type="button"
              onClick={() => navigate(module.path)}
              className="group flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 text-left transition-all hover:border-brand-cyan/40 hover:bg-white hover:shadow-glass"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/90 text-brand-cyan">
                  <module.icon className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-xs font-bold text-ink-primary">
                    {module.title}
                  </span>
                  <span className="text-[11px] leading-snug text-ink-secondary">
                    {module.description}
                  </span>
                </div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-cyan" />
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
