import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type {
  CreateExpensePayload,
  CreateProjectLogPayload,
  ExpenseItem,
  FieldTask,
  ProjectLogItem,
} from '@/types/field'
import type { ProjectSummary } from '@/types/projects'

async function fetchFieldTasks(): Promise<FieldTask[]> {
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
}

async function createProjectLog(
  payload: CreateProjectLogPayload,
): Promise<ProjectLogItem> {
  const response = await api.post<ApiResponse<ProjectLogItem>>(
    `/projects/${payload.projectId}/logs`,
    {
      progressPercent: payload.progressPercent,
      notes: payload.notes,
      photoUrl: payload.photoUrl,
    },
  )
  return response.data.data
}

async function fetchExpenses(status?: string): Promise<ExpenseItem[]> {
  const response = await api.get<ApiResponse<ExpenseItem[]>>('/expenses', {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

async function createExpense(
  payload: CreateExpensePayload,
): Promise<ExpenseItem> {
  const response = await api.post<ApiResponse<ExpenseItem>>('/expenses', {
    projectId: payload.projectId,
    category: payload.category,
    description: payload.description,
    amount: payload.amount,
    receiptUrl: payload.receiptUrl,
  })
  return response.data.data
}

export function useFieldTasks() {
  return useQuery({
    queryKey: queryKeys.fieldTasks,
    queryFn: fetchFieldTasks,
  })
}

export function useCreateProjectLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProjectLog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.fieldTasks })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}

export function useExpenses(status?: string) {
  return useQuery({
    queryKey: queryKeys.expenses(status),
    queryFn: () => fetchExpenses(status),
  })
}

export function useCreateExpense() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] })
    },
  })
}
