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

  const leftAccent = isOverBudget
    ? 'border-l-4 border-l-sem-danger'
    : isWarningBudget
      ? 'border-l-4 border-l-sem-warning'
      : isSelected
        ? 'border-l-4 border-l-brand-cyan'
        : ''

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'bento-glass flex w-full cursor-pointer flex-col gap-2.5 rounded-3xl p-4 text-left transition-all',
        leftAccent,
        isSelected
          ? 'bg-white/95 ring-2 ring-brand-cyan/35'
          : 'hover:-translate-y-0.5 hover:bg-white/90',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
              categoryBadge,
            )}
          >
            {categoryLabel}
          </span>
          <span
            className={cn(
              'rounded-full border px-2 py-0.5 text-[10px] font-bold',
              EXPENSE_STATUS_BADGES[expense.status],
            )}
          >
            {EXPENSE_STATUS_LABELS[expense.status]}
          </span>
          {isOverBudget ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-900">
              <AlertTriangle className="size-3 shrink-0" />
              Over {effectiveAbsorption}%
            </span>
          ) : isWarningBudget ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
              <AlertTriangle className="size-3 shrink-0" />
              Budget {effectiveAbsorption}%
            </span>
          ) : null}
        </div>
        {isOverBudget ? (
          <span
            className="size-2.5 shrink-0 rounded-full bg-sem-danger"
            title={`Melebihi 100% Budget (${effectiveAbsorption}%)`}
          />
        ) : isWarningBudget ? (
          <span
            className="size-2.5 shrink-0 rounded-full bg-sem-warning"
            title={`Mendekati 80–100% Budget (${effectiveAbsorption}%)`}
          />
        ) : null}
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-base font-extrabold text-ink-primary tabular-nums">
          {formatCurrency(expense.amount)}
        </p>
        <span className="shrink-0 font-mono text-[11px] font-medium text-ink-muted">
          {formatDate(expense.expenseDate ?? expense.createdAt)}
        </span>
      </div>

      <p className="text-xs text-ink-secondary">
        <span className="font-semibold text-ink-primary">
          {expense.submittedBy.fullName}
        </span>{' '}
        •{' '}
        <span className="font-mono font-bold text-brand-cyan">
          {expense.project.projectCode}
        </span>{' '}
        <span className="text-ink-muted">
          ({expense.project.client.companyName})
        </span>
      </p>

      <p className="line-clamp-2 text-xs text-ink-muted">
        {expense.description}
      </p>

      {budget && estimatedCost > 0 ? (
        <div className="rounded-2xl border border-slate-200/75 bg-white/80 px-3 py-2">
          <BudgetAbsorptionBar
            estimatedCost={estimatedCost}
            approvedExpenses={projectedApproved}
            compact
          />
        </div>
      ) : null}

      <p className="text-[11px] font-medium text-ink-muted">
        {expense.project.title} • {formatRelativeTime(expense.createdAt)}
      </p>
    </button>
  )
}
