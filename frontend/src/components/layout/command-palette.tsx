import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  FilePlus2,
  Map,
  Search,
  UserRound,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getNavigationForRole } from '@/config/navigation'
import { formatBadgeCount } from '@/hooks/use-nav-badges'
import { cn } from '@/lib/utils'
import type { Role } from '@/types/auth'

interface PaletteItem {
  id: string
  title: string
  subtitle: string
  path: string
  group: 'Navigasi Modul' | 'Aksi Cepat'
  icon: LucideIcon
  badgeCount?: number
  keywords: string
}

function getQuickActionsForRole(role: Role): PaletteItem[] {
  const shared: PaletteItem[] = [
    {
      id: 'action-profile',
      title: 'Profil Pengguna & Keamanan Sesi',
      subtitle: 'Lihat hak akses role dan kelola sesi login Anda',
      path: '/profile',
      group: 'Aksi Cepat',
      icon: UserRound,
      keywords: 'profil akun sesi keluar logout role',
    },
  ]

  if (role === 'SALES') {
    return [
      {
        id: 'action-new-quotation',
        title: 'Buat Quotation / RAB Baru',
        subtitle: 'Susun penawaran RAB/BOQ lengkap dengan PPN 11%',
        path: '/sales/quotations/new',
        group: 'Aksi Cepat',
        icon: FilePlus2,
        keywords: 'buat quotation rab boq penawaran baru ppn',
      },
      {
        id: 'action-repeat-order',
        title: 'Ajukan Repeat Order Retainer',
        subtitle: 'Buat SPK Preventive Maintenance cepat untuk klien tetap',
        path: '/sales/repeat-order',
        group: 'Aksi Cepat',
        icon: Zap,
        keywords: 'repeat order retainer pm spk cepat',
      },
      ...shared,
    ]
  }

  if (role === 'OWNER') {
    return [
      {
        id: 'action-owner-map',
        title: 'Buka Peta Command Center Penuh',
        subtitle: 'Pantau status pin proyek Makassar, Jakarta, dan Surabaya',
        path: '/map',
        group: 'Aksi Cepat',
        icon: Map,
        keywords: 'peta map command center pin lokasi proyek',
      },
      ...shared,
    ]
  }

  return shared
}

export function CommandPalette({
  role,
  badges,
  open,
  onOpenChange,
}: {
  role: Role
  badges: Record<string, number>
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = getNavigationForRole(role).map((route) => ({
      id: `nav-${route.path}`,
      title: route.title,
      subtitle: route.description,
      path: route.path,
      group: 'Navigasi Modul',
      icon: route.icon,
      badgeCount: badges[route.path] ?? 0,
      keywords: `${route.title} ${route.description} ${route.path}`.toLowerCase(),
    }))
    return [...navItems, ...getQuickActionsForRole(role)]
  }, [role, badges])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) {
      return items
    }
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(normalized) ||
        item.subtitle.toLowerCase().includes(normalized) ||
        item.keywords.includes(normalized),
    )
  }, [items, query])

  const safeActiveIndex =
    filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setQuery('')
      setActiveIndex(0)
    }
    onOpenChange(nextOpen)
  }

  const handleSelect = (item: PaletteItem) => {
    handleOpenChange(false)
    navigate(item.path)
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) {
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filtered.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const selected = filtered[safeActiveIndex]
      if (selected) {
        handleSelect(selected)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden p-0 sm:max-w-lg"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Pencarian Cepat KaryaOps</DialogTitle>
          <DialogDescription>
            Lompat cepat ke modul atau aksi sesuai peran Anda.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5">
          <Search className="size-4 shrink-0 text-brand-cyan" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Cari modul, proyek, SPK, atau aksi cepat..."
            aria-label="Cari modul atau aksi cepat"
            className="w-full bg-transparent text-sm font-medium text-ink-primary placeholder:text-ink-muted focus:outline-none"
          />
          <kbd className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-ink-muted">
              Tidak ada modul atau aksi yang cocok dengan &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul role="listbox" aria-label="Hasil pencarian cepat" className="flex flex-col gap-1">
              {filtered.map((item, idx) => {
                const isSelected = idx === safeActiveIndex
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
                        isSelected
                          ? 'bg-sky-50/95 text-brand-cyan'
                          : 'text-ink-primary hover:bg-slate-50',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-xl border',
                            isSelected
                              ? 'brand-grad border-transparent text-white shadow-cta'
                              : 'border-slate-200/80 bg-white text-ink-secondary',
                          )}
                        >
                          <item.icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-ink-primary">
                              {item.title}
                            </span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                              {item.group}
                            </span>
                          </div>
                          <p className="truncate text-[11px] text-ink-secondary">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {item.badgeCount && item.badgeCount > 0 ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900 tabular-nums">
                            {formatBadgeCount(item.badgeCount)}
                          </span>
                        ) : null}
                        <ArrowRight
                          className={cn(
                            'size-3.5 transition-opacity',
                            isSelected
                              ? 'text-brand-cyan opacity-100'
                              : 'text-ink-muted opacity-40',
                          )}
                        />
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200/70 bg-white/60 px-4 py-2 text-[11px] text-ink-muted">
          <span>Gunakan ↑ ↓ untuk memilih, Enter untuk membuka</span>
          <span className="font-mono font-semibold text-brand-cyan">⌘K</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
