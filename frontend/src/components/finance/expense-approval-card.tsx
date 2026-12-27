import { AlertTriangle } from 'lucide-react'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  getExpenseCategoryLabel,
  MEP_EXPENSE_CATEGORY_BADGES,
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
  const categoryLabel = getExpenseCategoryLabel(expense.category)
  const categoryBadge =
    MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
    MEP_EXPENSE_CATEGORY_BADGES.OTHER

  const budget = expense.projectBudgetSummary
  const estimatedCost =
    budget?.estimatedCost ?? expense.project.estimatedCost ?? 0
  const approvedTotal = budget?.approvedExpensesTotal ?? 0
  const projectedApproved =
    expense.status === 'PENDING'
      ? approvedTotal + expense.amount
      : approvedTotal
  const currentAbsorption =
    budget?.absorptionPercent ??
    (estimatedCost > 0 ? Math.round((approvedTotal / estimatedCost) * 100) : 0)
  const projectedAbsorption =
    estimatedCost > 0
      ? Math.round((projectedApproved / estimatedCost) * 100)
      : projectedApproved > 0
        ? 100
        : 0
  const effectiveAbsorption = Math.max(currentAbsorption, projectedAbsorption)
  const isOverBudget = estimatedCost > 0 && effectiveAbsorption > 100
  const isWarningBudget =
    estimatedCost > 0 && !isOverBudget && effectiveAbsorption >= 80

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors',
        isSelected
          ? 'border-sky-300 bg-sky-50/70 ring-1 ring-sky-200'
          : 'border-slate-200 bg-white hover:bg-slate-50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-sky-700">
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
            <span
              className={cn(
                'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                categoryBadge,
              )}
            >
              {categoryLabel}
            </span>
            {isOverBudget ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                <AlertTriangle className="size-3 shrink-0" />
                Over Budget ({effectiveAbsorption}%)
              </span>
            ) : isWarningBudget ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                <AlertTriangle className="size-3 shrink-0" />
                Budget {effectiveAbsorption}%
              </span>
            ) : null}
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">
            {categoryLabel}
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
            {formatDate(expense.expenseDate ?? expense.createdAt)}
          </p>
        </div>
      </div>

      <p className="line-clamp-2 text-xs text-slate-500">
        {expense.description}
      </p>

      {budget && estimatedCost > 0 ? (
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-2">
          <BudgetAbsorptionBar
            estimatedCost={estimatedCost}
            approvedExpenses={projectedApproved}
            compact
          />
        </div>
      ) : null}

      <p className="text-[11px] text-slate-400">
        Diajukan oleh {expense.submittedBy.fullName} •{' '}
        {formatRelativeTime(expense.createdAt)}
      </p>
    </button>
  )
}
