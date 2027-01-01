import { ArrowRight, Bell, CheckCircle2 } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getNavigationForRole } from '@/config/navigation'
import { formatBadgeCount } from '@/hooks/use-nav-badges'
import type { Role } from '@/types/auth'

export function NotificationPopover({
  role,
  badges,
}: {
  role: Role
  badges: Record<string, number>
}) {
  const navigate = useNavigate()

  const queueItems = useMemo(() => {
    return getNavigationForRole(role)
      .map((route) => ({
        route,
        count: badges[route.path] ?? 0,
      }))
      .filter((entry) => entry.count > 0)
  }, [role, badges])

  const totalPending = useMemo(
    () => queueItems.reduce((sum, item) => sum + item.count, 0),
    [queueItems],
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={
          totalPending > 0
            ? `Notifikasi (${totalPending} antrean menunggu)`
            : 'Notifikasi'
        }
        className="bento-glass relative flex size-10 shrink-0 items-center justify-center rounded-full text-ink-secondary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan focus-visible:ring-2 focus-visible:ring-sky-400/40 focus-visible:outline-none"
      >
        <Bell className="size-[18px]" />
        {totalPending > 0 ? (
          <span
            aria-hidden="true"
            className="absolute top-2 right-2.5 size-2 rounded-full bg-sem-danger ring-2 ring-white"
          />
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-2">
        <DropdownMenuLabel className="flex items-center justify-between px-2 py-1.5">
          <span className="text-xs font-extrabold tracking-tight text-ink-primary">
            Antrean &amp; Notifikasi
          </span>
          {totalPending > 0 ? (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900 tabular-nums">
              {formatBadgeCount(totalPending)} menunggu
            </span>
          ) : (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              Terkendali
            </span>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {queueItems.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 px-3 py-6 text-center">
            <CheckCircle2 className="size-7 text-sem-success" />
            <p className="text-xs font-bold text-ink-primary">
              Semua antrean beres
            </p>
            <p className="text-[11px] text-ink-muted">
              Belum ada approval, tagihan, atau tugas baru yang tertunda.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {queueItems.map(({ route, count }) => (
              <DropdownMenuItem
                key={route.path}
                onClick={() => navigate(route.path)}
                className="flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-brand-cyan">
                    <route.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-primary">
                      {route.title}
                    </p>
                    <p className="truncate text-[11px] font-normal text-ink-secondary">
                      {count} item membutuhkan tindak lanjut
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900 tabular-nums">
                    {formatBadgeCount(count)}
                  </span>
                  <ArrowRight className="size-3.5 text-ink-muted" />
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
