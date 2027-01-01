import { LogOut, Network } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getNavigationForRole, getRoleHomePath } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { formatBadgeCount } from '@/hooks/use-nav-badges'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { cn } from '@/lib/utils'
import { ROLE_LABELS, type Role } from '@/types/auth'

export function SidebarNav({
  role,
  badges = {},
  mode = 'rail',
  onNavigate,
}: {
  role: Role
  badges?: Record<string, number>
  mode?: 'rail' | 'drawer'
  onNavigate?: () => void
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const navigation = getNavigationForRole(role)
  const homePath = getRoleHomePath(role)
  const isRail = mode === 'rail'
  const labelClass = isRail ? 'rail-label' : ''

  const handleLogout = () => {
    onNavigate?.()
    logout()
    toast.info('Anda telah keluar dari KaryaOps')
    navigate('/login', { replace: true })
  }

  return (
    <div
      className={cn(
        'flex h-full flex-col justify-between',
        isRail ? '' : 'p-4',
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {/* Brand Lockup */}
        <Link
          to={homePath}
          onClick={onNavigate}
          className="flex items-center gap-3 px-1.5 py-1.5"
        >
          <div className="brand-grad flex size-9 shrink-0 items-center justify-center rounded-2xl text-white shadow-cta">
            <Network className="size-[19px]" />
          </div>
          <div className={cn('min-w-0', labelClass)}>
            <p className="text-sm leading-tight font-extrabold tracking-tight text-ink-primary">
              KaryaOps
            </p>
            <p className="truncate text-[11px] font-medium text-ink-muted">
              PT KaryaOps Teknik Nusantara
            </p>
          </div>
        </Link>

        {/* Navigation Items */}
        <nav
          aria-label="Navigasi utama"
          className="flex flex-1 flex-col gap-1.5 overflow-x-hidden overflow-y-auto pt-2"
        >
          {navigation.map((item) => {
            const count = badges[item.path] ?? 0
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                title={item.title}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center justify-between gap-2 rounded-full px-2.5 py-2.5 transition-colors',
                    isActive
                      ? 'brand-grad text-white shadow-cta'
                      : 'text-ink-secondary hover:bg-sky-50/90 hover:text-brand-cyan',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="relative inline-flex shrink-0 items-center justify-center">
                        <item.icon className="size-[19px]" />
                        {isRail && count > 0 ? (
                          <span
                            aria-hidden="true"
                            className={cn(
                              'absolute -top-1 -right-1 size-2 rounded-full ring-2',
                              isActive
                                ? 'bg-amber-300 ring-brand-cyan'
                                : 'bg-sem-danger ring-white',
                            )}
                          />
                        ) : null}
                      </span>
                      <span
                        className={cn(
                          'truncate text-sm font-semibold',
                          labelClass,
                        )}
                      >
                        {item.title}
                      </span>
                    </div>

                    {count > 0 ? (
                      <span
                        aria-label={`${count} item menunggu`}
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums',
                          labelClass,
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'bg-amber-100 text-amber-900',
                        )}
                      >
                        {formatBadgeCount(count)}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom User & Logout Block */}
      {user ? (
        <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 px-1 pt-3">
          <Link
            to="/profile"
            onClick={onNavigate}
            title={user.fullName}
            className="flex min-w-0 items-center gap-2.5"
          >
            <Avatar className="size-9 shrink-0 border-2 border-white shadow-sm">
              <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
            </Avatar>
            <div className={cn('min-w-0', labelClass)}>
              <p className="truncate text-xs font-bold text-ink-primary">
                {user.fullName}
              </p>
              <span
                className={cn(
                  'mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold',
                  ROLE_BADGE_CLASSES[user.role],
                )}
              >
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar dari KaryaOps"
            title="Keluar"
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-rose-50 hover:text-sem-danger',
              labelClass,
            )}
          >
            <LogOut className="size-[17px]" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
