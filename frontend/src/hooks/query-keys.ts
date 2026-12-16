export const queryKeys = {
  dashboardSummary: ['dashboard', 'summary'] as const,
  dashboardMap: (filters: object) => ['dashboard', 'map', filters] as const,
  auditLogs: ['audit-logs'] as const,
  contracts: (status?: string) => ['contracts', status ?? 'all'] as const,
  projects: (status?: string) => ['projects', status ?? 'all'] as const,
  projectDetail: (id: string) => ['projects', 'detail', id] as const,
  fieldStaff: ['users', 'FIELD_STAFF'] as const,
  expenses: (status?: string) => ['expenses', status ?? 'all'] as const,
}

export const INVALIDATION_KEYS = [
  ['contracts'],
  ['projects'],
  ['dashboard'],
  ['audit-logs'],
  ['expenses'],
] as const
