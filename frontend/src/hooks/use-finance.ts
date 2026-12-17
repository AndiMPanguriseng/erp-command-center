import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { DashboardSummary } from '@/types/dashboard'
import type { ExpenseSummary } from '@/types/expenses'
import type {
  CreateInvoicePayload,
  CreatePaymentPayload,
  CreatePaymentResult,
  InvoiceRecord,
  ProfitProjectRow,
} from '@/types/finance'
import type { ProjectSummary } from '@/types/projects'

async function fetchInvoices(status?: string): Promise<InvoiceRecord[]> {
  const response = await api.get<ApiResponse<InvoiceRecord[]>>('/invoices', {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

async function createInvoice(
  payload: CreateInvoicePayload,
): Promise<InvoiceRecord> {
  const response = await api.post<ApiResponse<InvoiceRecord>>(
    '/invoices',
    payload,
  )
  return response.data.data
}

async function createPayment(
  payload: CreatePaymentPayload,
): Promise<CreatePaymentResult> {
  const response = await api.post<ApiResponse<CreatePaymentResult>>(
    '/payments',
    {
      invoiceId: payload.invoiceId,
      amountPaid: payload.amountPaid,
      ...(payload.paymentDate ? { paymentDate: payload.paymentDate } : {}),
      method: payload.method,
      ...(payload.proofUrl ? { proofUrl: payload.proofUrl } : {}),
    },
  )
  return response.data.data
}

async function fetchFinanceExpenses(
  status?: string,
): Promise<ExpenseSummary[]> {
  const response = await api.get<ApiResponse<ExpenseSummary[]>>('/expenses', {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

async function approveExpense(id: string): Promise<ExpenseSummary> {
  const response = await api.patch<ApiResponse<ExpenseSummary>>(
    `/expenses/${id}/approve`,
  )
  return response.data.data
}

async function rejectExpense({
  id,
  rejectionReason,
}: {
  id: string
  rejectionReason: string
}): Promise<ExpenseSummary> {
  const response = await api.patch<ApiResponse<ExpenseSummary>>(
    `/expenses/${id}/reject`,
    { rejectionReason },
  )
  return response.data.data
}

async function fetchProfitRows(): Promise<ProfitProjectRow[]> {
  const [summaryResponse, projectsResponse] = await Promise.all([
    api.get<ApiResponse<DashboardSummary>>('/dashboard/summary'),
    api.get<ApiResponse<ProjectSummary[]>>('/projects'),
  ])

  const summary = summaryResponse.data.data
  const projects = projectsResponse.data.data
  const projectMap = new Map(projects.map((project) => [project.id, project]))

  return summary.profitComparisonChart.map((point) => {
    const project = projectMap.get(point.projectId)
    const contractValue = project?.contractValue ?? 0
    const estimatedCost = project?.estimatedCost ?? 0
    const approvedExpenses = Math.max(contractValue - point.realProfit, 0)
    const marginPercent =
      contractValue > 0 ? (point.realProfit / contractValue) * 100 : 0

    return {
      projectId: point.projectId,
      projectCode: point.projectCode,
      title: point.title,
      clientName: project?.client.companyName ?? '-',
      status: project?.status ?? null,
      contractValue,
      estimatedCost,
      estimatedProfit: point.estimatedProfit,
      approvedExpenses,
      realProfit: point.realProfit,
      marginPercent,
    }
  })
}

function useInvalidateQueries() {
  const queryClient = useQueryClient()

  return (keys: string[]) =>
    Promise.all(
      keys.map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    )
}

export function useInvoices(status?: string) {
  return useQuery({
    queryKey: queryKeys.invoices(status),
    queryFn: () => fetchInvoices(status),
  })
}

export function useFinanceExpenses(status?: string) {
  return useQuery({
    queryKey: queryKeys.expenses(status),
    queryFn: () => fetchFinanceExpenses(status),
  })
}

export function useProfitAnalysis() {
  return useQuery({
    queryKey: queryKeys.profitAnalysis,
    queryFn: fetchProfitRows,
  })
}

export function useCreateInvoice() {
  const invalidate = useInvalidateQueries()

  return useMutation({
    mutationFn: createInvoice,
    onSuccess: () =>
      invalidate(['invoices', 'dashboard', 'audit-logs', 'finance']),
  })
}

export function useCreatePayment() {
  const invalidate = useInvalidateQueries()

  return useMutation({
    mutationFn: createPayment,
    onSuccess: () =>
      invalidate(['invoices', 'dashboard', 'audit-logs', 'finance']),
  })
}

export function useApproveExpense() {
  const invalidate = useInvalidateQueries()

  return useMutation({
    mutationFn: approveExpense,
    onSuccess: () =>
      invalidate([
        'expenses',
        'dashboard',
        'audit-logs',
        'projects',
        'finance',
      ]),
  })
}

export function useRejectExpense() {
  const invalidate = useInvalidateQueries()

  return useMutation({
    mutationFn: rejectExpense,
    onSuccess: () =>
      invalidate([
        'expenses',
        'dashboard',
        'audit-logs',
        'projects',
        'finance',
      ]),
  })
}
