import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { INVALIDATION_KEYS, queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse, AuthUser } from '@/types/auth'
import type {
  Contract,
  ContractStatus,
  RejectContractPayload,
} from '@/types/contracts'
import type {
  ApproveSpkPayload,
  ProjectDetail,
  ProjectStatus,
  ProjectSummary,
  RejectSpkPayload,
} from '@/types/projects'

async function fetchContracts(status?: ContractStatus): Promise<Contract[]> {
  const response = await api.get<ApiResponse<Contract[]>>('/contracts', {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

async function fetchProjects(status?: ProjectStatus): Promise<ProjectSummary[]> {
  const response = await api.get<ApiResponse<ProjectSummary[]>>('/projects', {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

async function fetchProjectDetail(id: string): Promise<ProjectDetail> {
  const response = await api.get<ApiResponse<ProjectDetail>>(`/projects/${id}`)
  return response.data.data
}

async function fetchFieldStaff(): Promise<AuthUser[]> {
  const response = await api.get<ApiResponse<AuthUser[]>>('/users', {
    params: { role: 'FIELD_STAFF' },
  })
  return response.data.data
}

export function useContracts(status?: ContractStatus) {
  return useQuery({
    queryKey: queryKeys.contracts(status),
    queryFn: () => fetchContracts(status),
  })
}

export function useProjects(status?: ProjectStatus) {
  return useQuery({
    queryKey: queryKeys.projects(status),
    queryFn: () => fetchProjects(status),
  })
}

export function useProjectDetail(id: string | null) {
  return useQuery({
    queryKey: queryKeys.projectDetail(id ?? ''),
    queryFn: () => fetchProjectDetail(id as string),
    enabled: Boolean(id),
  })
}

export function useFieldStaffOptions() {
  return useQuery({
    queryKey: queryKeys.fieldStaff,
    queryFn: fetchFieldStaff,
  })
}

function useInvalidateApprovalData() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all(
      INVALIDATION_KEYS.map((queryKey) =>
        queryClient.invalidateQueries({ queryKey: [...queryKey] }),
      ),
    )
}

export function useApproveContract() {
  const invalidate = useInvalidateApprovalData()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api.patch<ApiResponse<Contract>>(
        `/contracts/${id}/approve`,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useRejectContract() {
  const invalidate = useInvalidateApprovalData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: RejectContractPayload
    }) => {
      const response = await api.patch<ApiResponse<Contract>>(
        `/contracts/${id}/reject`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useApproveSpk() {
  const invalidate = useInvalidateApprovalData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: ApproveSpkPayload
    }) => {
      const response = await api.patch<ApiResponse<ProjectSummary>>(
        `/projects/${id}/approve-spk`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useRejectSpk() {
  const invalidate = useInvalidateApprovalData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: RejectSpkPayload
    }) => {
      const response = await api.patch<ApiResponse<ProjectSummary>>(
        `/projects/${id}/reject-spk`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}
