import type {
  ExpenseStatus,
  ProjectStatus,
  ProjectUser,
} from '@/types/projects'

export interface ExpenseSummary {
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
  project: {
    id: string
    projectCode: string
    title: string
    status: ProjectStatus
    client: {
      id: string
      companyName: string
    }
  }
  submittedBy: ProjectUser
  approvedBy: ProjectUser | null
}
