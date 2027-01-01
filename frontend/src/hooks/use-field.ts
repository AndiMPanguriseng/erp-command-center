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
import type {
  ProjectSummary,
  ToggleChecklistItemResult,
} from '@/types/projects'

export async function fetchFieldTasks(): Promise<FieldTask[]> {
  const response = await api.get<ApiResponse<ProjectSummary[]>>('/projects')
  return response.data.data.map((project) => {
    const checklistItems = project.checklistItems ?? []
    const checklistSummary = project.checklistSummary ?? {
      total: checklistItems.length,
      completed: checklistItems.filter((item) => item.isChecked).length,
    }

    return {
      id: project.id,
      projectCode: project.projectCode,
      projectId: project.id,
      serviceType: project.serviceType ?? 'INSTALLATION',
      title: project.title,
      unitSummary: project.unitSummary ?? null,
      clientName: project.client.companyName,
      clientContactPerson: project.client.contactPerson,
      clientPhone: project.client.phone,
      status: project.status,
      progressPercent: project.progressPercent,
      locationAddress: project.locationAddress,
      latitude: project.latitude,
      longitude: project.longitude,
      deadline: project.deadline,
      fieldLead: project.fieldLead,
      checklistItems,
      checklistSummary,
    }
  })
}

async function createProjectLog(
  payload: CreateProjectLogPayload,
): Promise<ProjectLogItem> {
  const response = await api.post<ApiResponse<ProjectLogItem>>(
    `/projects/${payload.projectId}/logs`,
    {
      progressPercent: payload.progressPercent,
      notes: payload.notes,
      ...(payload.beforePhotoUrl ? { beforePhotoUrl: payload.beforePhotoUrl } : {}),
      photoUrl: payload.photoUrl,
      ...(payload.checkedItemIds !== undefined
        ? { checkedItemIds: payload.checkedItemIds }
        : {}),
    },
  )
  return response.data.data
}

async function toggleChecklistItem(payload: {
  projectId: string
  itemId: string
  isChecked: boolean
}): Promise<ToggleChecklistItemResult> {
  const response = await api.patch<ApiResponse<ToggleChecklistItemResult>>(
    `/projects/${payload.projectId}/checklist/${payload.itemId}`,
    { isChecked: payload.isChecked },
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

export function useToggleChecklistItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: toggleChecklistItem,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.fieldTasks })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({
        queryKey: queryKeys.projectDetail(variables.projectId),
      })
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
