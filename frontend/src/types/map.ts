import type { ServiceType } from '@/types/contracts'
import type { ChecklistSummary, InvoiceStatus, ProjectStatus } from '@/types/projects'

export type MapPinColor = 'GREEN' | 'AMBER' | 'RED'

export interface MapProject {
  id: string
  projectCode: string
  title: string
  serviceType?: ServiceType
  unitSummary?: string | null
  status: ProjectStatus
  province: string | null
  city: string | null
  locationAddress: string | null
  latitude: number | null
  longitude: number | null
  deadline: string | null
  progressPercent: number
  checklistSummary?: ChecklistSummary
  clientId: string
  clientName: string
  salesId: string
  salesName: string
  fieldLeadId: string | null
  fieldLeadName: string | null
  latestPhotoUrl: string | null
  contractValue: number
  estimatedCost: number
  approvedExpenses: number
  budgetAbsorptionPercent?: number
  realNetProfit: number
  paymentStatus: InvoiceStatus
  pinColor: MapPinColor
}

export interface MapFilters {
  province?: string
  city?: string
  status?: ProjectStatus
  salesId?: string
}
