export type Role = 'OWNER' | 'SALES' | 'FIELD_STAFF' | 'FINANCE'

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: Role
  isActive: boolean
}

export interface LoginResult {
  accessToken: string
  user: AuthUser
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  meta?: Record<string, unknown>
}

export interface ApiErrorResponse {
  success: false
  statusCode: number
  message: string | string[]
}

export const ROLE_LABELS: Record<Role, string> = {
  OWNER: 'Owner',
  SALES: 'Sales',
  FIELD_STAFF: 'Staf Lapangan',
  FINANCE: 'Finance',
}
