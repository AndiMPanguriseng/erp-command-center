import type {
  ExpenseStatus,
  ProjectStatus,
  ProjectUser,
} from '@/types/projects'

export interface ProjectBudgetSummary {
  estimatedCost: number
  approvedExpensesTotal: number
  pendingExpensesTotal: number
  absorptionPercent: number
}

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
  expenseDate?: string
  createdAt: string
  updatedAt: string
  project: {
    id: string
    projectCode: string
    title: string
    status: ProjectStatus
    estimatedCost?: number
    client: {
      id: string
      companyName: string
    }
  }
  projectBudgetSummary?: ProjectBudgetSummary
  submittedBy: ProjectUser
  approvedBy: ProjectUser | null
}
