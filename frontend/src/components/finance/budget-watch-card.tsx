import { CheckCircle2, Flame, ShieldAlert } from 'lucide-react'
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
      .slice(0, 5)
  }, [expenses])

  return (
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Flame className="size-4 text-amber-600" />
              Pengawasan Budget Klaim
            </CardTitle>
            <CardDescription className="text-xs">
              Klaim pending pada proyek di zona warning anggaran (≥ 80%).
            </CardDescription>
          </div>
          {!isLoading && watchItems.length > 0 ? (
            <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold tabular-nums text-amber-800">
              {watchItems.length} klaim
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-24 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : watchItems.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <p className="text-sm font-semibold text-slate-900">
              Anggaran proyek aman
            </p>
            <p className="max-w-xs text-xs text-slate-500">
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
                    'flex flex-col gap-2 rounded-lg border p-3',
                    isOver
                      ? 'border-rose-200 bg-rose-50/40'
                      : 'border-amber-200 bg-amber-50/40',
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
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                            categoryBadge,
                          )}
                        >
                          {getExpenseCategoryLabel(expense.category)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs font-semibold text-slate-900">
                        {expense.project.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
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
                        'inline-flex items-center gap-1 text-[11px] font-semibold',
                        isOver ? 'text-rose-700' : 'text-amber-800',
                      )}
                    >
                      <ShieldAlert className="size-3.5 shrink-0" />
                      {isOver
                        ? `Proyeksi over budget (${projectedAbsorption}%)`
                        : `Proyeksi zona warning (${projectedAbsorption}%)`}
                    </span>
                    <Link
                      to="/finance/expenses"
                      className="inline-flex h-7 shrink-0 items-center rounded-lg bg-sky-700 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800"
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
