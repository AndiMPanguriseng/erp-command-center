import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { AuditLogEntry } from '@/types/audit'
import type { DashboardSummary } from '@/types/dashboard'
import type { ExpenseSummary } from '@/types/expenses'
import type { ProjectSummary } from '@/types/projects'

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get<ApiResponse<DashboardSummary>>(
    '/dashboard/summary',
  )
  return response.data.data
}

async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  const response = await api.get<ApiResponse<AuditLogEntry[]>>('/audit-logs')
  return response.data.data
}

async function fetchAllProjects(): Promise<ProjectSummary[]> {
  const response = await api.get<ApiResponse<ProjectSummary[]>>('/projects')
  return response.data.data
}

async function fetchPendingExpenses(): Promise<ExpenseSummary[]> {
  const response = await api.get<ApiResponse<ExpenseSummary[]>>('/expenses', {
    params: { status: 'PENDING' },
  })
  return response.data.data
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: queryKeys.dashboardSummary,
    queryFn: fetchDashboardSummary,
  })
}

export function useAuditLogs() {
  return useQuery({
    queryKey: queryKeys.auditLogs,
    queryFn: fetchAuditLogs,
  })
}

export function useAllProjects() {
  return useQuery({
    queryKey: queryKeys.projects(),
    queryFn: fetchAllProjects,
  })
}

export function usePendingExpenses() {
  return useQuery({
    queryKey: queryKeys.expenses('PENDING'),
    queryFn: fetchPendingExpenses,
  })
}
