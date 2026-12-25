import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { INVALIDATION_KEYS, queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type {
  ClientType,
  Contract,
  ResubmitContractPayload,
} from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'
import type {
  Client,
  CreateClientPayload,
  CreateContractPayload,
  CreateProjectPayload,
  CreateQuotationPayload,
  Quotation,
  QuotationListMeta,
  QuotationListParams,
  ResubmitSpkPayload,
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

async function fetchQuotationList(
  params: QuotationListParams,
): Promise<{ data: Quotation[]; meta: QuotationListMeta }> {
  const query: Record<string, string | number> = {}
  if (params.page !== undefined) query.page = params.page
  if (params.limit !== undefined) query.limit = params.limit
  if (params.status) query.status = params.status
  if (params.search?.trim()) query.search = params.search.trim()

  const response = await api.get<ApiResponse<Quotation[]>>('/quotations', {
    params: query,
  })
  const data = response.data.data
  const meta = response.data.meta as unknown as QuotationListMeta | undefined
  return {
    data,
    meta: meta ?? {
      page: 1,
      limit: data.length,
      total: data.length,
      totalPages: 1,
    },
  }
}

export function useQuotationList(params: QuotationListParams) {
  return useQuery({
    queryKey: queryKeys.quotationList(params),
    queryFn: () => fetchQuotationList(params),
    placeholderData: keepPreviousData,
  })
}

export function useQuotation(id: string | null) {
  return useQuery({
    queryKey: queryKeys.quotationDetail(id ?? ''),
    queryFn: async () => {
      const response = await api.get<ApiResponse<Quotation>>(
        `/quotations/${id as string}`,
      )
      return response.data.data
    },
    enabled: Boolean(id),
    retry: false,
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

export function useResubmitContract() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: ResubmitContractPayload
    }) => {
      const response = await api.patch<ApiResponse<Contract>>(
        `/contracts/${id}/resubmit`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

export function useResubmitSpk() {
  const invalidate = useInvalidateSalesData()

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: ResubmitSpkPayload
    }) => {
      const response = await api.patch<ApiResponse<ProjectSummary>>(
        `/projects/${id}/resubmit-spk`,
        payload,
      )
      return response.data.data
    },
    onSuccess: invalidate,
  })
}

