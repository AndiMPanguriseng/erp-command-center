import type { Role } from '@/types/auth'
import type {
  ClientType,
  QuotationItem,
  QuotationStatus,
  RabItemCategory,
  ServiceType,
} from '@/types/contracts'

export interface ClientSalesRef {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface Client {
  id: string
  companyName: string
  contactPerson: string
  phone: string
  email: string | null
  address: string | null
  type: ClientType
  assignedSalesId: string
  createdAt: string
  updatedAt: string
  assignedSales: ClientSalesRef
  _count: {
    quotations: number
    contracts: number
    projects: number
  }
}

export interface QuotationClientRef {
  id: string
  companyName: string
  contactPerson: string
  phone: string
  email: string | null
  type: ClientType
}

export interface QuotationContractRef {
  id: string
  contractNumber: string
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'SIGNED' | 'REJECTED'
}

export interface Quotation {
  id: string
  quotationCode: string
  clientId: string
  salesId: string
  serviceType: ServiceType
  title: string
  scopeOfWork: string
  subtotal: number
  taxRate: number
  taxAmount: number
  totalAmount: number
  status: QuotationStatus
  validUntil: string | null
  createdAt: string
  updatedAt: string
  client: QuotationClientRef
  sales: ClientSalesRef
  items?: QuotationItem[]
  contract: QuotationContractRef | null
}

export interface QuotationListMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface QuotationListParams {
  page?: number
  limit?: number
  status?: QuotationStatus
  search?: string
}

export type UpdatableQuotationStatus = 'DRAFT' | 'SENT' | 'NEGOTIATION' | 'LOST'

export interface CreateClientPayload {
  companyName: string
  contactPerson: string
  phone: string
  email?: string
  address?: string
  type?: ClientType
  assignedSalesId?: string
}

export interface CreateQuotationItemPayload {
  category: RabItemCategory
  description: string
  quantity: number
  unit: string
  unitPrice: number
}

export interface CreateQuotationPayload {
  clientId: string
  serviceType?: ServiceType
  title: string
  scopeOfWork: string
  taxRate?: number
  items?: CreateQuotationItemPayload[]
  totalAmount?: number
  validUntil?: string
}

export interface UpdateQuotationStatusPayload {
  status: UpdatableQuotationStatus
}

export interface CreateContractPayload {
  termsAndCond?: string
  totalValue?: number
}

export interface UploadSignedPayload {
  signedDocUrl: string
}

export interface ProjectChecklistItemInput {
  unitTag?: string
  label: string
}

export interface CreateProjectPayload {
  contractId?: string
  clientId?: string
  fieldLeadId?: string
  serviceType?: ServiceType
  title: string
  unitSummary?: string
  checklistItems?: ProjectChecklistItemInput[]
  contractValue?: number
  estimatedCost?: number
  locationAddress?: string
  province?: string
  city?: string
  latitude?: number
  longitude?: number
  startDate?: string
  deadline?: string
}

export interface ResubmitSpkPayload {
  serviceType?: ServiceType
  title?: string
  unitSummary?: string
  checklistItems?: ProjectChecklistItemInput[]
  contractValue?: number
  estimatedCost?: number
  locationAddress?: string
  province?: string
  city?: string
  latitude?: number
  longitude?: number
  startDate?: string
  deadline?: string
}
