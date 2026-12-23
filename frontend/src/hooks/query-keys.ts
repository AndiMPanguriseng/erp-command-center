export const queryKeys = {
  dashboardSummary: ['dashboard', 'summary'] as const,
  dashboardMap: (filters: object) => ['dashboard', 'map', filters] as const,
  auditLogs: ['audit-logs'] as const,
  contracts: (status?: string) => ['contracts', status ?? 'all'] as const,
  projects: (status?: string) => ['projects', status ?? 'all'] as const,
  projectDetail: (id: string) => ['projects', 'detail', id] as const,
  fieldStaff: ['users', 'FIELD_STAFF'] as const,
  fieldTasks: ['field', 'tasks'] as const,
  expenses: (status?: string) => ['expenses', status ?? 'all'] as const,
  clients: (type?: string) => ['clients', type ?? 'all'] as const,
  quotations: ['quotations'] as const,
  quotationList: (params: object) => ['quotations', 'list', params] as const,
  quotationDetail: (id: string) => ['quotations', 'detail', id] as const,
  invoices: (status?: string) => ['invoices', status ?? 'all'] as const,
  profitAnalysis: ['finance', 'profit'] as const,
}

export const INVALIDATION_KEYS = [
  ['contracts'],
  ['projects'],
  ['dashboard'],
  ['audit-logs'],
  ['expenses'],
  ['clients'],
  ['quotations'],
] as const
