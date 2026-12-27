import type {
  InvoiceStatus,
  ProjectStatus,
  ProjectUser,
} from '@/types/projects'

export interface InvoicePayment {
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

export interface InvoiceRecord {
  id: string
  invoiceNumber: string
  projectId: string
  termLabel?: string | null
  subtotal?: number
  taxRate?: number
  taxAmount?: number
  amount: number
  dueDate: string
  status: InvoiceStatus
  createdAt: string
  updatedAt: string
  totalPaid: number
  remaining: number
  project: {
    id: string
    projectCode: string
    title: string
    status: ProjectStatus
    client: {
      id: string
      companyName: string
      contactPerson: string
      phone?: string | null
      email?: string | null
      address?: string | null
    }
  }
  payments: InvoicePayment[]
}

export interface CreateInvoicePayload {
  projectId: string
  termLabel?: string
  taxRate?: number
  amount: number
  dueDate: string
}

export interface CreatePaymentPayload {
  invoiceId: string
  amountPaid: number
  paymentDate?: string
  method: string
  proofUrl?: string
}

export interface PaymentRecord {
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

export interface CreatePaymentResult extends PaymentRecord {
  invoice: {
    id: string
    invoiceNumber: string
    amount: number
    dueDate: string
    status: InvoiceStatus
    totalPaid: number
    remaining: number
  }
}

export interface ProfitProjectRow {
  projectId: string
  projectCode: string
  title: string
  clientName: string
  status: ProjectStatus | null
  contractValue: number
  estimatedCost: number
  estimatedProfit: number
  approvedExpenses: number
  realProfit: number
  marginPercent: number
}
