import type { Role } from '@/types/auth'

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

export interface ContractPerson {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface ContractQuotation {
  id: string
  quotationCode: string
  title: string
  scopeOfWork: string
  totalAmount: number
  status: QuotationStatus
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
