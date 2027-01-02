import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import {
  getExpenseCategoryLabel,
  MEP_EXPENSE_CATEGORY_BADGES,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expenses'

interface BudgetWatchItem {
  expense: ExpenseSummary
  estimatedCost: number
  approvedTotal: number
  projectedWithPending: number
  currentAbsorption: number
  projectedAbsorption: number
}

export function BudgetWatchCard({
  expenses,
  isLoading = false,
}: {
  expenses: ExpenseSummary[]
  isLoading?: boolean
}) {
  const watchItems = useMemo<BudgetWatchItem[]>(() => {
    const items: BudgetWatchItem[] = []

    for (const expense of expenses) {
      if (expense.status !== 'PENDING') {
        continue
      }

      const summary = expense.projectBudgetSummary
      const estimatedCost =
        summary?.estimatedCost ?? expense.project.estimatedCost ?? 0
      if (estimatedCost <= 0) {
        continue
      }

      const approvedTotal = summary?.approvedExpensesTotal ?? 0
      const pendingTotal = Math.max(
        summary?.pendingExpensesTotal ?? 0,
        expense.amount,
      )
      const currentAbsorption =
        summary?.absorptionPercent ??
        Math.round((approvedTotal / estimatedCost) * 100)
      const projectedWithPending = approvedTotal + pendingTotal
      const projectedAbsorption = Math.round(
        (projectedWithPending / estimatedCost) * 100,
      )

      if (currentAbsorption >= 80 || projectedAbsorption >= 80) {
        items.push({
          expense,
          estimatedCost,
          approvedTotal,
          projectedWithPending,
          currentAbsorption,
          projectedAbsorption,
        })
      }
    }

    return items
      .sort(
        (a, b) =>
          b.projectedAbsorption - a.projectedAbsorption ||
          b.expense.amount - a.expense.amount,
      )
      .slice(0, 4)
  }, [expenses])

  return (
    <Card>
      <CardHeader className="pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <AlertTriangle className="size-4 shrink-0 text-sem-danger" />
              <span>Budget Watch Alert</span>
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs text-ink-muted">
              Klaim pending pada proyek di zona warning anggaran (≥ 80%).
            </CardDescription>
          </div>
          <Link
            to="/finance/profit"
            className="shrink-0 text-xs font-semibold text-brand-cyan hover:underline"
          >
            Profit Proyek →
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-24 w-full animate-pulse rounded-2xl bg-white/75"
              />
            ))}
          </div>
        ) : watchItems.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/70 py-7 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100/80 text-sem-success">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-bold text-ink-primary">
              Anggaran proyek aman
            </p>
            <p className="max-w-xs text-xs text-ink-muted">
              Tidak ada klaim pending pada proyek dengan serapan biaya ≥ 80%.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {watchItems.map((item) => {
              const {
                expense,
                estimatedCost,
                approvedTotal,
                projectedWithPending,
                projectedAbsorption,
              } = item
              const isOver = projectedAbsorption > 100
              const categoryBadge =
                MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
                MEP_EXPENSE_CATEGORY_BADGES.OTHER

              return (
                <li
                  key={expense.id}
                  className={cn(
                    'flex flex-col gap-2 rounded-2xl border p-3.5',
                    isOver
                      ? 'border-rose-200/90 bg-rose-50/70'
                      : 'border-amber-200/90 bg-amber-50/70',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-ink-primary">
                          {expense.project.projectCode}
                        </span>
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                            categoryBadge,
                          )}
                        >
                          {getExpenseCategoryLabel(expense.category)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-ink-primary">
                        {expense.project.client.companyName} —{' '}
                        {expense.project.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-secondary tabular-nums">
                        Klaim {formatCurrency(expense.amount)} • Disetujui{' '}
                        {formatCompactCurrency(approvedTotal)} /{' '}
                        {formatCompactCurrency(estimatedCost)}
                      </p>
                    </div>
                  </div>

                  <BudgetAbsorptionBar
                    estimatedCost={estimatedCost}
                    approvedExpenses={projectedWithPending}
                    compact
                  />

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 text-[11px] font-bold',
                        isOver ? 'text-sem-danger' : 'text-amber-900',
                      )}
                    >
                      <ShieldAlert className="size-3.5 shrink-0" />
                      {isOver
                        ? `Proyeksi over budget (${projectedAbsorption}%)`
                        : `Proyeksi zona warning (${projectedAbsorption}%)`}
                    </span>
                    <Link
                      to="/finance/expenses"
                      className="inline-flex h-7 shrink-0 items-center rounded-full border border-slate-200/90 bg-white/90 px-3 text-xs font-bold text-ink-primary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan"
                    >
                      Verifikasi
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
