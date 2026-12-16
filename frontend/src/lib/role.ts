import type { Role } from '@/types/auth'

export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  OWNER: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  SALES: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  FIELD_STAFF: 'border-sky-200 bg-sky-50 text-sky-700',
  FINANCE: 'border-amber-200 bg-amber-50 text-amber-700',
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
