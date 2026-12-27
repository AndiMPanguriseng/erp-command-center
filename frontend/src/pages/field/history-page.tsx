import {
  Activity,
  Briefcase,
  CheckSquare,
  FileText,
  History,
  Loader2,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import { useExpenses, useFieldTasks } from '@/hooks/use-field'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  MEP_EXPENSE_CATEGORY_BADGES,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
  getExpenseCategoryLabel,
} from '@/lib/status'
import { cn } from '@/lib/utils'

const DEFAULT_CATEGORY_BADGE = 'border-slate-200 bg-slate-100 text-slate-700'

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round(value)))
}

export function HistoryPage() {
  const { user } = useAuth()
  const {
    data: tasks,
    isPending: tasksPending,
    refetch: refetchTasks,
  } = useFieldTasks()
  const {
    data: expenses,
    isPending: expensesPending,
    refetch: refetchExpenses,
  } = useExpenses()

  const recentTasks = useMemo(() => {
    return [...(tasks ?? [])]
      .sort((a, b) => b.progressPercent - a.progressPercent)
      .slice(0, 5)
  }, [tasks])

  const recentExpenses = useMemo(() => {
    return [...(expenses ?? [])]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5)
  }, [expenses])

  if (tasksPending || expensesPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
        <p className="mt-2 text-sm text-slate-500">Memuat riwayat...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Riwayat
          </h1>
          <p className="text-xs text-slate-500">
            Ringkasan progres SPK dan klaim biaya lapangan Anda.
          </p>
        </div>
        <Button
          onClick={() => {
            void refetchTasks()
            void refetchExpenses()
          }}
          variant="outline"
          size="sm"
          className="min-h-9 shrink-0 bg-white"
        >
          <RefreshCw className="mr-1.5 h-4 w-4" />
          Segarkan
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Wrench className="size-4 text-sky-700" />
              Progres SPK Terbaru
            </CardTitle>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sky-800">
              {recentTasks.length}
            </span>
          </CardHeader>
          <CardContent className="pt-3">
            {recentTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Activity className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Belum ada aktivitas progres SPK
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentTasks.map((task) => {
                  const pct = clampProgress(task.progressPercent)
                  return (
                    <div
                      key={task.id}
                      className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors hover:border-sky-200 hover:bg-sky-50/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold text-sky-700">
                              {task.projectCode}
                            </span>
                            <span
                              className={cn(
                                'rounded border px-1.5 py-0.5 text-[10px] font-semibold',
                                SERVICE_TYPE_BADGES[task.serviceType],
                              )}
                            >
                              {SERVICE_TYPE_LABELS[task.serviceType]}
                            </span>
                          </div>
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {task.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {task.clientName}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="text-xs font-bold tabular-nums text-slate-900">
                            {pct}%
                          </span>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                              PROJECT_STATUS_BADGES[task.status],
                            )}
                          >
                            {PROJECT_STATUS_LABELS[task.status]}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={cn(
                              'h-1.5 rounded-full transition-all',
                              pct >= 100 ? 'bg-emerald-600' : 'bg-sky-600',
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <CheckSquare className="size-3 text-sky-700" />
                            {task.checklistSummary.completed}/
                            {task.checklistSummary.total} checklist
                          </span>
                          <span className="tabular-nums">
                            {task.deadline
                              ? `Tenggat ${formatDate(task.deadline)}`
                              : 'Tanpa tenggat'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ReceiptText className="size-4 text-sky-700" />
              Klaim Biaya Terbaru
            </CardTitle>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sky-800">
              {recentExpenses.length}
            </span>
          </CardHeader>
          <CardContent className="pt-3">
            {recentExpenses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FileText className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Belum ada klaim biaya
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentExpenses.map((expense) => {
                  const categoryBadgeClass =
                    MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
                    DEFAULT_CATEGORY_BADGE

                  return (
                    <div
                      key={expense.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 transition-colors hover:border-sky-200 hover:bg-sky-50/30"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[11px] font-semibold text-sky-700">
                              {expense.project.projectCode}
                            </span>
                            <span
                              className={cn(
                                'rounded border px-1.5 py-0.5 text-[10px] font-semibold',
                                categoryBadgeClass,
                              )}
                            >
                              {getExpenseCategoryLabel(expense.category)}
                            </span>
                          </div>
                          <p className="line-clamp-1 text-xs font-medium text-slate-800">
                            {expense.description}
                          </p>
                          <p className="text-[10px] tabular-nums text-slate-400">
                            {formatDate(expense.createdAt)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <p className="whitespace-nowrap text-xs font-bold tabular-nums text-slate-900">
                            {formatCurrency(Number(expense.amount))}
                          </p>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                              EXPENSE_STATUS_BADGES[expense.status],
                            )}
                          >
                            {EXPENSE_STATUS_LABELS[expense.status]}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/90 bg-white shadow-xs">
        <CardHeader className="border-b border-slate-100 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <History className="size-4 text-sky-700" />
            Profil Teknisi Lapangan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-950 p-3 text-white">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
              <ShieldCheck className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user?.fullName ?? 'Staf Lapangan'}
              </p>
              <p className="truncate text-xs text-slate-300">
                {user?.email ?? '-'}
              </p>
            </div>
            <span className="shrink-0 rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
              FIELD STAFF
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Briefcase className="size-3.5 text-sky-700" />
                <span>Total SPK</span>
              </div>
              <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {tasks?.length ?? 0}
              </p>
              <p className="text-[11px] text-slate-500">SPK ditugaskan</p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ReceiptText className="size-3.5 text-sky-700" />
                <span>Total Klaim</span>
              </div>
              <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {expenses?.length ?? 0}
              </p>
              <p className="text-[11px] text-slate-500">Klaim diajukan</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
