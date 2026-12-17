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
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40">
        <Avatar size="sm" className="bg-indigo-100 text-indigo-700">
          <AvatarFallback className="bg-indigo-100 text-xs font-semibold text-indigo-700">
            {getInitials(user.fullName)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate text-xs font-semibold text-slate-700 sm:block">
          {user.fullName}
        </span>
        <ChevronDown className="hidden size-3.5 text-slate-400 sm:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-sm font-semibold text-slate-900">
              {user.fullName}
            </span>
            <span className="truncate text-xs font-normal text-slate-500">
              {user.email}
            </span>
            <span className="mt-1 text-[11px] font-semibold text-indigo-600">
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
          Profil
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
