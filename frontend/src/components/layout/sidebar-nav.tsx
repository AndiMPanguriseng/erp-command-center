import { Gauge } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { getNavigationForRole } from '@/config/navigation'
import { formatBadgeCount } from '@/hooks/use-nav-badges'
import { cn } from '@/lib/utils'
import type { Role } from '@/types/auth'

export function SidebarNav({
  role,
  badges = {},
  onNavigate,
}: {
  role: Role
  badges?: Record<string, number>
  onNavigate?: () => void
}) {
  const navigation = getNavigationForRole(role)

  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex h-16 items-center gap-3 border-b border-slate-800/90 px-5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-400">
          <Gauge className="size-5" />
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-bold tracking-tight text-white">
            KaryaOps
          </span>
          <span className="truncate text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            MEP &amp; HVAC Command
          </span>
        </div>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
          Operasional
        </p>
        {navigation.map((item) => {
          const count = badges[item.path] ?? 0
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-l-sky-400 bg-sky-500/15 text-white'
                    : 'border-l-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-100',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'size-4 shrink-0',
                      isActive ? 'text-sky-400' : 'text-slate-400',
                    )}
                  />
                  <span className="flex-1 truncate">{item.title}</span>
                  {count > 0 ? (
                    <span
                      aria-label={`${count} item menunggu`}
                      className={cn(
                        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums text-white',
                        isActive ? 'bg-sky-500' : 'bg-rose-600',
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

      <div className="border-t border-slate-800/90 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-400" />
          <p className="truncate text-[11px] font-semibold text-slate-300">
            PT KaryaOps Teknik Nusantara
          </p>
        </div>
        <p className="mt-0.5 text-[10px] text-slate-500">
          MEP &amp; HVAC Engineering Suite
        </p>
      </div>
    </div>
  )
}
