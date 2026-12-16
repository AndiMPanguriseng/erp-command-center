import type { Role } from '@/types/auth'

export interface AuditLogEntry {
  id: string
  userId: string
  entityName: string
  entityId: string
  action: string
  oldValue: unknown
  newValue: unknown
  createdAt: string
  user: {
    id: string
    fullName: string
    email: string
    role: Role
  }
}
