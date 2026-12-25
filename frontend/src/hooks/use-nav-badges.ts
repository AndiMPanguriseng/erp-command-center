import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import { isInvoiceOverdue } from '@/lib/finance'
import type { ApiResponse, Role } from '@/types/auth'
import type { Contract } from '@/types/contracts'
import type { ExpenseSummary } from '@/types/expenses'
import type { FieldTask } from '@/types/field'
import type { InvoiceRecord } from '@/types/finance'
import type { ProjectSummary } from '@/types/projects'

export function formatBadgeCount(count: number): string {
  return count > 99 ? '99+' : String(count)
}

export function useNavBadges(role?: Role): Record<string, number> {
  const isOwner = role === 'OWNER'
  const isFinance = role === 'FINANCE'
  const isSales = role === 'SALES'
  const isFieldStaff = role === 'FIELD_STAFF'

  const ownerPendingContracts = useQuery({
    queryKey: queryKeys.contracts('PENDING_APPROVAL'),
    queryFn: async (): Promise<Contract[]> => {
      const response = await api.get<ApiResponse<Contract[]>>('/contracts', {
        params: { status: 'PENDING_APPROVAL' },
      })
      return response.data.data
    },
    enabled: isOwner,
  })

  const ownerPendingProjects = useQuery({
    queryKey: queryKeys.projects('PENDING_APPROVAL'),
    queryFn: async (): Promise<ProjectSummary[]> => {
      const response = await api.get<ApiResponse<ProjectSummary[]>>(
        '/projects',
        { params: { status: 'PENDING_APPROVAL' } },
      )
      return response.data.data
    },
    enabled: isOwner,
  })

  const financePendingExpenses = useQuery({
    queryKey: queryKeys.expenses('PENDING'),
    queryFn: async (): Promise<ExpenseSummary[]> => {
      const response = await api.get<ApiResponse<ExpenseSummary[]>>(
        '/expenses',
        { params: { status: 'PENDING' } },
      )
      return response.data.data
    },
    enabled: isFinance,
  })

  const financeInvoices = useQuery({
    queryKey: queryKeys.invoices(),
    queryFn: async (): Promise<InvoiceRecord[]> => {
      const response = await api.get<ApiResponse<InvoiceRecord[]>>('/invoices')
      return response.data.data
    },
    enabled: isFinance,
  })

  const salesContracts = useQuery({
    queryKey: queryKeys.contracts(),
    queryFn: async (): Promise<Contract[]> => {
      const response = await api.get<ApiResponse<Contract[]>>('/contracts')
      return response.data.data
    },
    enabled: isSales,
  })

  const salesProjects = useQuery({
    queryKey: queryKeys.projects(),
    queryFn: async (): Promise<ProjectSummary[]> => {
      const response = await api.get<ApiResponse<ProjectSummary[]>>('/projects')
      return response.data.data
    },
    enabled: isSales,
  })

  const fieldTasks = useQuery({
    queryKey: queryKeys.fieldTasks,
    queryFn: async (): Promise<FieldTask[]> => {
      const response = await api.get<ApiResponse<ProjectSummary[]>>('/projects')
      return response.data.data.map((project) => ({
        id: project.id,
        projectCode: project.projectCode,
        projectId: project.id,
        title: project.title,
        clientName: project.client.companyName,
        status: project.status,
        progressPercent: project.progressPercent,
        locationAddress: project.locationAddress,
        fieldLead: project.fieldLead,
      }))
    },
    enabled: isFieldStaff,
  })

  return useMemo(() => {
    const badges: Record<string, number> = {}

    if (isOwner) {
      const approvalCount =
        (ownerPendingContracts.data?.length ?? 0) +
        (ownerPendingProjects.data?.length ?? 0)
      if (approvalCount > 0) {
        badges['/approvals'] = approvalCount
      }
      return badges
    }

    if (isFinance) {
      const pendingExpenseCount = financePendingExpenses.data?.length ?? 0
      if (pendingExpenseCount > 0) {
        badges['/finance/expenses'] = pendingExpenseCount
      }

      const overdueInvoiceCount = (financeInvoices.data ?? []).filter(
        (invoice) => isInvoiceOverdue(invoice),
      ).length
      if (overdueInvoiceCount > 0) {
        badges['/finance/receivables'] = overdueInvoiceCount
      }
      return badges
    }

    if (isSales) {
      const contracts = salesContracts.data ?? []
      const projects = salesProjects.data

      const contractActionCount = contracts.filter(
        (contract) =>
          contract.status === 'APPROVED' || contract.status === 'REJECTED',
      ).length
      if (contractActionCount > 0) {
        badges['/sales/contracts'] = contractActionCount
      }

      if (projects) {
        const rejectedSpkCount = projects.filter(
          (project) =>
            project.status === 'CANCELLED' && !project.fieldLeadId,
        ).length

        const projectContractIds = new Set(
          projects
            .map((project) => project.contractId)
            .filter((contractId): contractId is string => Boolean(contractId)),
        )

        const signedWithoutSpkCount = contracts.filter(
          (contract) =>
            contract.status === 'SIGNED' &&
            !projectContractIds.has(contract.id),
        ).length

        const projectActionCount = rejectedSpkCount + signedWithoutSpkCount
        if (projectActionCount > 0) {
          badges['/sales/projects'] = projectActionCount
        }
      }
      return badges
    }

    if (isFieldStaff) {
      const activeTaskCount = (fieldTasks.data ?? []).filter(
        (task) => task.status !== 'COMPLETED' && task.status !== 'CANCELLED',
      ).length
      if (activeTaskCount > 0) {
        badges['/field/tasks'] = activeTaskCount
      }
      return badges
    }

    return badges
  }, [
    isOwner,
    isFinance,
    isSales,
    isFieldStaff,
    ownerPendingContracts.data,
    ownerPendingProjects.data,
    financePendingExpenses.data,
    financeInvoices.data,
    salesContracts.data,
    salesProjects.data,
    fieldTasks.data,
  ])
}
