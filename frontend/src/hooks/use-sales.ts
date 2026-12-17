import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { INVALIDATION_KEYS, queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { ClientType, Contract } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'
import type {
  Client,
  CreateClientPayload,
  CreateContractPayload,
  CreateProjectPayload,
  CreateQuotationPayload,
  Quotation,
  UpdateQuotationStatusPayload,
  UploadSignedPayload,
} from '@/types/sales'

async function fetchClients(type?: ClientType): Promise<Client[]> {
  const response = await api.get<ApiResponse<Client[]>>('/clients', {
    params: type ? { type } : undefined,
  })
  return response.data.data
}

async function fetchQuotations(): Promise<Quotation[]> {
  const response = await api.get<ApiResponse<Quotation[]>>('/quotations')
  return response.data.data
}

export function useClients(type?: ClientType) {
  return useQuery({
    queryKey: queryKeys.clients(type),
    queryFn: () => fetchClients(type),
  })
}

export function useQuotations() {
  return useQuery({
    queryKey: queryKeys.quotations,
    queryFn: fetchQuotations,
  })
}

function useInvalidateSalesData() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all(
      INVALIDATION_KEYS.map((queryKey) =>
        queryClient.invalidateQueries({ queryKey: [...queryKey] }),
      ),
    )
}

export function useCreateClient() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async (payload: CreateClientPayload) => {
      const response = await api.post<ApiResponse<Client>>('/clients', payload)
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useCreateQuotation() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async (payload: CreateQuotationPayload) => {
      const response = await api.post<ApiResponse<Quotation>>(
        '/quotations',
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useUpdateQuotationStatus() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateQuotationStatusPayload
    }) => {
      const response = await api.patch<ApiResponse<Quotation>>(
        `/quotations/${id}/status`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useCreateContractFromQuotation() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async ({
      quotationId,
      payload,
    }: {
      quotationId: string
      payload: CreateContractPayload
    }) => {
      const response = await api.post<ApiResponse<Contract>>(
        `/contracts/from-quotation/${quotationId}`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useUploadSignedContract() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: UploadSignedPayload
    }) => {
      const response = await api.patch<ApiResponse<Contract>>(
        `/contracts/${id}/upload-signed`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useCreateProject() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async (payload: CreateProjectPayload) => {
      const response = await api.post<ApiResponse<ProjectSummary>>(
        '/projects',
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

