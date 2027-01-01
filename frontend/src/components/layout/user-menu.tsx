import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/use-auth'
import { getInitials } from '@/lib/role'
import { ROLE_LABELS } from '@/types/auth'

export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  const handleLogout = () => {
    logout()
    toast.info('Anda telah keluar dari KaryaOps')
    navigate('/login', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="bento-glass flex h-10 items-center gap-2 rounded-full pr-3 pl-1.5 text-left transition-colors hover:border-brand-cyan/40 focus-visible:ring-2 focus-visible:ring-sky-400/40 focus-visible:outline-none">
        <Avatar size="sm" className="size-7 border border-white shadow-xs">
          <AvatarFallback className="text-[11px] font-bold">
            {getInitials(user.fullName)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate text-xs font-bold text-ink-primary sm:block">
          {user.fullName}
        </span>
        <ChevronDown className="hidden size-3.5 text-ink-muted sm:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-sm font-bold text-ink-primary">
              {user.fullName}
            </span>
            <span className="truncate text-xs font-normal text-ink-secondary">
              {user.email}
            </span>
            <span className="mt-1.5 inline-flex self-start rounded-full border border-sky-200 bg-sky-100/90 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-900">
              {ROLE_LABELS[user.role]}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => navigate('/profile')}
          className="gap-2"
        >
          <UserRound className="size-4" />
          Profil &amp; Keamanan Sesi
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={handleLogout}
          className="gap-2"
        >
          <LogOut className="size-4" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
