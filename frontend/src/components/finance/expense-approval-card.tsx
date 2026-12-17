import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expenses'

export function ExpenseApprovalCard({
  expense,
  isSelected,
  onSelect,
}: {
  expense: ExpenseSummary
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors',
        isSelected
          ? 'border-indigo-300 bg-indigo-50/60 ring-1 ring-indigo-200'
          : 'border-slate-200 bg-white hover:bg-slate-50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-indigo-600">
              {expense.project.projectCode}
            </span>
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                EXPENSE_STATUS_BADGES[expense.status],
              )}
            >
              {EXPENSE_STATUS_LABELS[expense.status]}
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">
            {expense.category}
          </p>
          <p className="truncate text-xs text-slate-500">
            {expense.project.title} • {expense.project.client.companyName}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-bold tabular-nums text-slate-900">
            {formatCurrency(expense.amount)}
          </p>
          <p className="text-[11px] text-slate-400">
            {formatDate(expense.createdAt)}
          </p>
        </div>
      </div>
      <p className="line-clamp-2 text-xs text-slate-500">
        {expense.description}
      </p>
      <p className="text-[11px] text-slate-400">
        Diajukan oleh {expense.submittedBy.fullName} •{' '}
        {formatRelativeTime(expense.createdAt)}
      </p>
    </button>
  )
}
