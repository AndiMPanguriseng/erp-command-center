import type { ServiceType } from '@/types/contracts'
import type { ProjectStatus } from '@/types/projects'

export interface ProfitComparisonPoint {
  projectId: string
  projectCode: string
  title: string
  estimatedProfit: number
  realProfit: number
}

export interface PendingApprovalSummary {
  contractsCount: number
  contractsValue: number
  spkCount: number
  spkValue: number
  totalHeldValue: number
}

export interface ServiceTypeBreakdownBucket {
  count: number
  revenue: number
  realProfit: number
}

export interface ServiceTypeBreakdown {
  installation: ServiceTypeBreakdownBucket
  preventiveMaintenance: ServiceTypeBreakdownBucket
}

export interface BurnRateAlert {
  projectId: string
  projectCode: string
  title: string
  clientName: string
  serviceType: ServiceType
  progressPercent: number
  estimatedCost: number
  approvedExpenses: number
  absorptionPercent: number
}

export interface UnbilledProjectAlert {
  projectId: string
  projectCode: string
  title: string
  clientName: string
  progressPercent: number
  status: ProjectStatus
  contractValue: number
  totalInvoiced: number
  unbilledAmount: number
}

export interface DashboardSummary {
  totalRevenue: number
  realNetProfit: number
  pendingReceivables: number
  activeProjectsCount: number
  profitComparisonChart: ProfitComparisonPoint[]
  pendingApprovalSummary?: PendingApprovalSummary
  serviceTypeBreakdown?: ServiceTypeBreakdown
  burnRateAlerts?: BurnRateAlert[]
  unbilledRevenueTotal?: number
  unbilledProjects?: UnbilledProjectAlert[]
}
