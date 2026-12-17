import type {
  ExpenseStatus,
  ProjectStatus,
  ProjectUser,
} from '@/types/projects'

export interface FieldTask {
  id: string
  projectCode: string
  projectId: string
  title: string
  clientName: string
  status: ProjectStatus
  progressPercent: number
  locationAddress: string | null
  fieldLead: ProjectUser | null
}

export interface CreateProjectLogPayload {
  projectId: string
  progressPercent: number
  notes: string
  photoUrl: string | null
}

export interface ProjectLogItem {
  id: string
  projectId: string
  fieldStaffId: string
  progressPercent: number
  notes: string
  photoUrl: string | null
  createdAt: string
  fieldStaff: ProjectUser
}

export interface CreateExpensePayload {
  projectId: string
  category: string
  description: string
  amount: number
  receiptUrl: string | null
}

export interface ExpenseItem {
  id: string
  projectId: string
  project: {
    id: string
    projectCode: string
    title: string
  }
  submittedById: string
  category: string
  description: string
  amount: number
  receiptUrl: string | null
  status: ExpenseStatus
  approvedById: string | null
  rejectionReason: string | null
  createdAt: string
  submittedBy: ProjectUser
}
