import type { Role } from '@/types/auth'

export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  OWNER: 'border-sky-200 bg-sky-100/90 text-sky-900',
  SALES: 'border-indigo-200 bg-indigo-100/90 text-indigo-900',
  FIELD_STAFF: 'border-sky-200 bg-sky-100 text-sky-900',
  FINANCE: 'border-amber-200 bg-amber-100/90 text-amber-900',
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}
