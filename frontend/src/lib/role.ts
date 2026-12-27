import type { Role } from '@/types/auth'

export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  OWNER: 'border-slate-300 bg-slate-900 text-white',
  SALES: 'border-sky-200 bg-sky-50 text-sky-800',
  FIELD_STAFF: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  FINANCE: 'border-amber-200 bg-amber-50 text-amber-800',
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
