import type { Role } from '@/types/auth'
import type { ClientType, ContractStatus } from '@/types/contracts'

export type ProjectStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'SURVEY'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE'

export type ExpenseStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ProjectUser {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface ProjectClient {
  id: string
  companyName: string
  contactPerson: string
  phone: string
  email: string | null
  address: string | null
  type: ClientType
  assignedSalesId: string
  assignedSales: ProjectUser
}

export interface ProjectContractRef {
  id: string
  contractNumber: string
  status: ContractStatus
  totalValue: number
  signedDocUrl: string | null
}

export interface ProjectSummary {
  id: string
  projectCode: string
  clientId: string
  contractId: string | null
  fieldLeadId: string | null
  title: string
  contractValue: number
  estimatedCost: number
  progressPercent: number
  status: ProjectStatus
  locationAddress: string | null
  province: string | null
  city: string | null
  latitude: number | null
  longitude: number | null
  startDate: string | null
  deadline: string | null
  rejectionReason?: string | null
  createdAt: string
  updatedAt: string
  client: ProjectClient
  contract: ProjectContractRef | null
  fieldLead: ProjectUser | null
}

export interface ProjectLog {
  id: string
  projectId: string
  fieldStaffId: string
  progressPercent: number
  notes: string
  photoUrl: string | null
  createdAt: string
  fieldStaff: ProjectUser
}

export interface ProjectExpense {
  id: string
  projectId: string
  submittedById: string
  category: string
  description: string
  amount: number
  receiptUrl: string | null
  status: ExpenseStatus
  approvedById: string | null
  rejectionReason: string | null
  createdAt: string
  updatedAt: string
  submittedBy: ProjectUser
  approvedBy: ProjectUser | null
}

export interface ProjectPayment {
  id: string
  invoiceId: string
  amountPaid: number
  paymentDate: string
  method: string
  proofUrl: string | null
  verifiedById: string
  createdAt: string
  verifiedBy: ProjectUser
}

export interface ProjectInvoice {
  id: string
  invoiceNumber: string
  projectId: string
  amount: number
  dueDate: string
  status: InvoiceStatus
  createdAt: string
  updatedAt: string
  payments: ProjectPayment[]
}

export interface ProjectDetail extends ProjectSummary {
  logs: ProjectLog[]
  expenses: ProjectExpense[]
  invoices: ProjectInvoice[]
  realProfit: number
  totalApprovedExpenses: number
  totalInvoiced: number
  totalPaid: number
  remainingReceivables: number
}

export interface ApproveSpkPayload {
  fieldLeadId: string
}

export interface RejectSpkPayload {
  rejectionReason: string
}
