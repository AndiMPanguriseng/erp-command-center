import type { ServiceType } from '@/types/contracts'
import type {
  ChecklistSummary,
  ExpenseStatus,
  ProjectChecklistItem,
  ProjectStatus,
  ProjectUser,
} from '@/types/projects'

export interface FieldTask {
  id: string
  projectCode: string
  projectId: string
  serviceType: ServiceType
  title: string
  unitSummary: string | null
  clientName: string
  clientContactPerson: string
  clientPhone: string
  status: ProjectStatus
  progressPercent: number
  locationAddress: string | null
  latitude: number | null
  longitude: number | null
  deadline: string | null
  fieldLead: ProjectUser | null
  checklistItems: ProjectChecklistItem[]
  checklistSummary: ChecklistSummary
}

export interface CreateProjectLogPayload {
  projectId: string
  progressPercent: number
  notes: string
  beforePhotoUrl?: string | null
  photoUrl: string | null
  checkedItemIds?: string[]
}

export interface ProjectLogItem {
  id: string
  projectId: string
  fieldStaffId: string
  progressPercent: number
  notes: string
  beforePhotoUrl: string | null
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
