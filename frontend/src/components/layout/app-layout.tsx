import { Menu, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { CommandPalette } from '@/components/layout/command-palette'
import { NotificationPopover } from '@/components/layout/notification-popover'
import { SidebarNav } from '@/components/layout/sidebar-nav'
import { UserMenu } from '@/components/layout/user-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { getNavigationForRole, getPageTitle } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import { formatBadgeCount, useNavBadges } from '@/hooks/use-nav-badges'
import { getInitials, ROLE_BADGE_CLASSES } from '@/lib/role'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/types/auth'

function formatCompactIndonesianDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function AppLayout() {
  const { user } = useAuth()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const navBadges = useNavBadges(user?.role)

  const todayLabel = useMemo(() => formatCompactIndonesianDate(new Date()), [])

  if (!user) {
    return null
  }

  const pageTitle = getPageTitle(location.pathname)
  const navigation = getNavigationForRole(user.role)
  const hasAnyBadge = Object.values(navBadges).some((count) => count > 0)

  if (user.role === 'FIELD_STAFF') {
    return (
      <div className="ambient-canvas flex min-h-screen justify-center text-ink-primary">
        <div className="relative flex min-h-screen w-full max-w-md flex-col pb-28">
          {/* Compact Frosted Top Header */}
          <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-sky-900 uppercase">
                  TEKNISI LAPANGAN
                </span>
                <span className="text-xs font-semibold text-ink-muted">
                  {todayLabel}
                </span>
              </div>
              <h1 className="mt-1 truncate text-lg font-extrabold tracking-tight text-ink-primary">
                {location.pathname === '/field/tasks'
                  ? `Halo, ${user.fullName}`
                  : pageTitle}
              </h1>
            </div>
            <Link
              to="/profile"
              aria-label={`Profil ${user.fullName}`}
              className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none"
            >
              <Avatar className="size-11 border-2 border-white shadow-sm">
                <AvatarFallback className="text-sm font-extrabold">
                  {getInitials(user.fullName)}
                </AvatarFallback>
              </Avatar>
            </Link>
          </header>

          <main className="flex-1 px-4 pt-1">
            <Outlet />
          </main>

          {/* Fixed Floating Frosted Glass Bottom Pill Dock */}
          <nav
            aria-label="Navigasi Teknisi"
            className="bottom-dock fixed inset-x-3 bottom-3.5 z-40 mx-auto grid max-w-[366px] grid-cols-3 gap-1 rounded-full p-1.5"
          >
            {navigation.map((item) => {
              const count = navBadges[item.path] ?? 0
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    cn(
                      'relative flex h-12 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-bold transition-all',
                      isActive
                        ? 'brand-grad text-white shadow-cta'
                        : 'text-ink-secondary hover:bg-sky-50/90 hover:text-brand-cyan',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className="size-[17px] shrink-0" />
                      <span className="truncate">{item.title}</span>
                      {count > 0 ? (
                        <span
                          aria-label={`${count} item menunggu`}
                          className={cn(
                            'absolute top-1 right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[10px] leading-none font-bold tabular-nums',
                            isActive
                              ? 'bg-white/25 text-white'
                              : 'bg-sem-danger text-white',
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
      </div>
    )
  }

  return (
    <div className="ambient-canvas min-h-screen text-ink-primary">
      {/* Detached Floating Hover-Expand Glass Icon Rail (Desktop >= 1024px) */}
      <aside
        aria-label={`Navigasi Utama ${ROLE_LABELS[user.role]}`}
        className="floating-rail fixed top-4 bottom-4 left-4 z-40 hidden flex-col justify-between overflow-hidden rounded-3xl p-2.5 lg:flex"
      >
        <SidebarNav role={user.role} badges={navBadges} mode="rail" />
      </aside>

      {/* Slide-out Glass Drawer (Tablet / Mobile < 1024px) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-72 border-r-white/90 bg-white/94 p-0 backdrop-blur-2xl"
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
            mode="drawer"
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Client-side Command Palette (Cmd+K / Ctrl+K) */}
      <CommandPalette
        role={user.role}
        badges={navBadges}
        open={commandOpen}
        onOpenChange={setCommandOpen}
      />

      {/* Main Content Container (fixed left offset for 68px collapsed rail + 16px inset) */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-4 lg:py-5 lg:pr-6 lg:pl-[104px]">
        {/* Minimal Floating Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileOpen(true)}
              className="bento-glass relative flex size-10 shrink-0 items-center justify-center rounded-full text-ink-primary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan lg:hidden"
            >
              <Menu className="size-[19px]" />
              {hasAnyBadge ? (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 size-2 rounded-full bg-sem-danger ring-2 ring-white"
                />
              ) : null}
            </button>

            <h1 className="truncate text-xl font-extrabold tracking-tight text-ink-primary lg:text-2xl">
              {pageTitle}
            </h1>
            <span
              className={cn(
                'hidden shrink-0 rounded-full border px-3 py-1 text-xs font-extrabold sm:inline-flex',
                ROLE_BADGE_CLASSES[user.role],
              )}
            >
              {ROLE_LABELS[user.role].toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search Pill triggering Command Palette */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Buka pencarian cepat (⌘K)"
              className="bento-glass flex h-10 items-center gap-2 rounded-full px-3 text-ink-muted transition-colors hover:border-brand-cyan/40 hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-sky-400/40 focus-visible:outline-none md:w-64 md:px-4"
            >
              <Search className="size-4 shrink-0 text-ink-muted" />
              <span className="hidden flex-1 truncate text-left text-xs font-medium md:block">
                Cari proyek, klien, SPK...
              </span>
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted md:inline-block">
                ⌘K
              </kbd>
            </button>

            <NotificationPopover role={user.role} badges={navBadges} />
            <UserMenu />
          </div>
        </header>

        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
