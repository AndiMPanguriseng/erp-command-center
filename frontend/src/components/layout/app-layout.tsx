import { Gauge, Menu } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { SidebarNav } from '@/components/layout/sidebar-nav'
import { UserMenu } from '@/components/layout/user-menu'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  getNavigationForRole,
  getPageTitle,
} from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { formatBadgeCount, useNavBadges } from '@/hooks/use-nav-badges'
import { ROLE_BADGE_CLASSES } from '@/lib/role'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/types/auth'

export function AppLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navBadges = useNavBadges(user?.role)

  if (!user) {
    return null
  }

  const pageTitle = getPageTitle(location.pathname)
  const navigation = getNavigationForRole(user.role)
  const hasAnyBadge = Object.values(navBadges).some((count) => count > 0)

  if (user.role === 'FIELD_STAFF') {
    return (
      <div className="min-h-screen bg-slate-100/75">
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 text-white">
          <div className="mx-auto flex h-16 max-w-md items-center justify-between gap-3 px-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-400">
                <Gauge className="size-5" />
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold text-white">
                  {pageTitle}
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  {ROLE_LABELS[user.role]} • MEP Field
                </span>
              </div>
            </div>
            <UserMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-md px-4 pt-4 pb-24">
          <Outlet />
        </main>

        <nav
          aria-label="Navigasi staf lapangan"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur"
        >
          <div className="mx-auto grid h-16 max-w-md grid-cols-3">
            {navigation.map((item) => {
              const count = navBadges[item.path] ?? 0
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    cn(
                      'flex h-full flex-col items-center justify-center gap-1 border-t-2 text-[11px] font-semibold transition-colors',
                      isActive
                        ? 'border-t-sky-600 text-sky-700'
                        : 'border-t-transparent text-slate-500 hover:text-slate-900',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="relative inline-flex items-center justify-center">
                        <item.icon className="size-5" />
                        {count > 0 ? (
                          <span
                            aria-label={`${count} item menunggu`}
                            className={cn(
                              'absolute -top-1.5 -right-3 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold tabular-nums text-white ring-2 ring-white',
                              isActive ? 'bg-sky-600' : 'bg-rose-600',
                            )}
                          >
                            {formatBadgeCount(count)}
                          </span>
                        ) : null}
                      </span>
                      <span>{item.title}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100/75">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-800 bg-slate-950 lg:block">
        <SidebarNav role={user.role} badges={navBadges} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 border-r-slate-800 bg-slate-950 p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Menu Navigasi</SheetTitle>
            <SheetDescription>
              Pilih modul KaryaOps sesuai peran Anda.
            </SheetDescription>
          </SheetHeader>
          <SidebarNav
            role={user.role}
            badges={navBadges}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur lg:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Buka menu navigasi"
            onClick={() => setMobileOpen(true)}
            className="relative lg:hidden"
          >
            <Menu className="size-5" />
            {hasAnyBadge ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 size-2 rounded-full bg-rose-600 ring-2 ring-white"
              />
            ) : null}
          </Button>

          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <h1 className="min-w-0 truncate text-base font-bold tracking-tight text-slate-900 lg:text-lg">
              {pageTitle}
            </h1>
          </div>

          <span
            className={cn(
              'hidden h-6 items-center rounded-full border px-2.5 text-[11px] font-semibold sm:inline-flex',
              ROLE_BADGE_CLASSES[user.role],
            )}
          >
            {ROLE_LABELS[user.role]}
          </span>

          <UserMenu />
        </header>

        <main className="mx-auto w-full max-w-[1400px] p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
