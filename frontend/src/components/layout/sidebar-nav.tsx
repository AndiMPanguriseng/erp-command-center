import { Layers } from 'lucide-react'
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
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <Layers className="size-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900">KaryaOps</span>
          <span className="text-[10px] font-semibold tracking-wide text-slate-500">
            Mini-ERP &amp; Command Center
          </span>
        </div>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          Menu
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
                  'flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-indigo-100 bg-indigo-50 text-indigo-700'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className="size-4 shrink-0" />
                  <span className="flex-1 truncate">{item.title}</span>
                  {count > 0 ? (
                    <span
                      aria-label={`${count} item menunggu`}
                      className={cn(
                        'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums text-white',
                        isActive ? 'bg-indigo-600' : 'bg-rose-600',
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

      <div className="border-t border-slate-200 px-5 py-4">
        <p className="text-[11px] font-semibold text-slate-500">KaryaOps v1.0</p>
        <p className="text-[11px] text-slate-400">
          Satu data, satu kebenaran.
        </p>
      </div>
    </div>
  )
}
