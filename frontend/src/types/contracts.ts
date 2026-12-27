import type { Role } from '@/types/auth'

export type ServiceType = 'INSTALLATION' | 'PREVENTIVE_MAINTENANCE'
export type RabItemCategory = 'JASA' | 'MATERIAL'

export type ContractStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SIGNED'
  | 'REJECTED'

export type QuotationStatus =
  | 'DRAFT'
  | 'SENT'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST'

export type ClientType = 'NEW_LEAD' | 'ONE_TIME' | 'RETAINER'

export interface QuotationItem {
  id: string
  quotationId: string
  category: RabItemCategory
  description: string
  quantity: number
  unit: string
  unitPrice: number
  lineTotal: number
  sortOrder: number
}

export interface ContractPerson {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface ContractQuotation {
  id: string
  quotationCode: string
  serviceType?: ServiceType
  title: string
  scopeOfWork: string
  subtotal?: number
  taxRate?: number
  taxAmount?: number
  totalAmount: number
  status: QuotationStatus
  items?: QuotationItem[]
  sales: ContractPerson
}

export interface ContractClient {
  id: string
  companyName: string
  contactPerson: string
  phone: string
  email: string | null
  address: string | null
  type: ClientType
}

export interface Contract {
  id: string
  contractNumber: string
  quotationId: string
  clientId: string
  termsAndCond: string
  totalValue: number
  status: ContractStatus
  approvedById: string | null
  approvedAt: string | null
  signedDocUrl: string | null
  rejectionReason: string | null
  createdAt: string
  updatedAt: string
  quotation: ContractQuotation
  client: ContractClient
  approvedBy: ContractPerson | null
}

export interface RejectContractPayload {
  rejectionReason: string
}

export interface ResubmitContractPayload {
  termsAndCond?: string
  totalValue?: number
}
