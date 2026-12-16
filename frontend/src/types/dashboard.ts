export interface ProfitComparisonPoint {
  projectId: string
  projectCode: string
  title: string
  estimatedProfit: number
  realProfit: number
}

export interface DashboardSummary {
  totalRevenue: number
  realNetProfit: number
  pendingReceivables: number
  activeProjectsCount: number
  profitComparisonChart: ProfitComparisonPoint[]
}
