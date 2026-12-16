import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getRoleHomePath } from '@/config/navigation'
import { useAuth } from '@/hooks/use-auth'
import type { Role } from '@/types/auth'

export function RoleGuard({
  roles,
  children,
}: {
  roles: Role[]
  children: ReactNode
}) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return <>{children}</>
}
