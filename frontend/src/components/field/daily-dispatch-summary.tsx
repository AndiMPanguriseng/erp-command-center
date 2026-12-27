import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  ReceiptText,
  Wrench,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { useExpenses } from '@/hooks/use-field'
import { formatCompactCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { FieldTask } from '@/types/field'

export interface DeadlineMeta {
  diffDays: number
  label: string
  tone: 'danger' | 'warning' | 'normal'
}

export function getDeadlineMeta(deadline: string | null): DeadlineMeta | null {
  if (!deadline) {
    return null
  }

  const parsed = new Date(deadline)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }

  const now = new Date()
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime()
  const targetStart = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  ).getTime()

  const diffDays = Math.round((targetStart - todayStart) / 86_400_000)

  if (diffDays < 0) {
    return {
      diffDays,
      label: `Lewat ${Math.abs(diffDays)} hr`,
      tone: 'danger',
    }
  }
  if (diffDays === 0) {
    return {
      diffDays,
      label: 'Hari ini',
      tone: 'danger',
    }
  }
  if (diffDays === 1) {
    return {
      diffDays,
      label: 'Besok',
      tone: 'warning',
    }
  }
  if (diffDays <= 3) {
    return {
      diffDays,
      label: `H-${diffDays} hr`,
      tone: 'warning',
    }
  }
  return {
    diffDays,
    label: `H-${diffDays} hr`,
    tone: 'normal',
  }
}

export function isTaskActive(task: FieldTask): boolean {
  return task.status !== 'COMPLETED' && task.status !== 'CANCELLED'
}

interface DailyDispatchSummaryProps {
  tasks: FieldTask[]
  onSelectTask?: (task: FieldTask) => void
}

export function DailyDispatchSummary({
  tasks,
  onSelectTask,
}: DailyDispatchSummaryProps) {
  const { data: expenses, isPending: expensesPending } = useExpenses()

  const dispatchStats = useMemo(() => {
    const activeTasks = tasks.filter(isTaskActive)
    const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length

    const activeWithDeadline = activeTasks
      .map((task) => ({
        task,
        meta: getDeadlineMeta(task.deadline),
      }))
      .filter(
        (entry): entry is { task: FieldTask; meta: DeadlineMeta } =>
          entry.meta !== null,
      )
      .sort((a, b) => a.meta.diffDays - b.meta.diffDays)

    const urgentEntry = activeWithDeadline[0] ?? null

    const totalChecklist = activeTasks.reduce(
      (acc, task) => acc + task.checklistSummary.total,
      0,
    )
    const completedChecklist = activeTasks.reduce(
      (acc, task) => acc + task.checklistSummary.completed,
      0,
    )

    return {
      activeCount: activeTasks.length,
      completedCount,
      urgentEntry,
      totalChecklist,
      completedChecklist,
    }
  }, [tasks])

  const expenseStats = useMemo(() => {
    const list = expenses ?? []
    let pendingCount = 0
    let pendingAmount = 0
    let approvedCount = 0
    let approvedAmount = 0

    for (const item of list) {
      const numericAmount = Number(item.amount)
      const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0
      if (item.status === 'PENDING') {
        pendingCount += 1
        pendingAmount += safeAmount
      } else if (item.status === 'APPROVED') {
        approvedCount += 1
        approvedAmount += safeAmount
      }
    }

    return {
      pendingCount,
      pendingAmount,
      approvedCount,
      approvedAmount,
    }
  }, [expenses])

  const urgentTone = dispatchStats.urgentEntry?.meta.tone ?? 'normal'

  return (
    <section
      aria-label="Ringkasan Dispatch Harian"
      className="space-y-2.5"
    >
      <div className="grid grid-cols-2 gap-2.5">
        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
                SPK Aktif
              </span>
              <span className="flex size-7 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Wrench className="size-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
                {dispatchStats.activeCount}
              </span>
              <span className="text-xs font-medium text-slate-500">SPK</span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
              <ClipboardCheck className="size-3.5 shrink-0 text-emerald-600" />
              <span className="truncate tabular-nums">
                {dispatchStats.completedCount} selesai
                {dispatchStats.totalChecklist > 0
                  ? ` • ${dispatchStats.completedChecklist}/${dispatchStats.totalChecklist} cek`
                  : ''}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            'border-slate-200/90 bg-white shadow-xs transition-colors',
            urgentTone === 'danger' && 'border-rose-200 bg-rose-50/30',
            urgentTone === 'warning' && 'border-amber-200 bg-amber-50/30',
            dispatchStats.urgentEntry &&
              onSelectTask &&
              'cursor-pointer hover:border-sky-300 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500/30',
          )}
          role={dispatchStats.urgentEntry && onSelectTask ? 'button' : undefined}
          tabIndex={dispatchStats.urgentEntry && onSelectTask ? 0 : undefined}
          onClick={() => {
            if (dispatchStats.urgentEntry && onSelectTask) {
              onSelectTask(dispatchStats.urgentEntry.task)
            }
          }}
          onKeyDown={(e) => {
            if (
              (e.key === 'Enter' || e.key === ' ') &&
              dispatchStats.urgentEntry &&
              onSelectTask
            ) {
              e.preventDefault()
              onSelectTask(dispatchStats.urgentEntry.task)
            }
          }}
        >
          <CardContent className="p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500">
                Deadline
              </span>
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-lg',
                  urgentTone === 'danger'
                    ? 'bg-rose-100 text-rose-700'
                    : urgentTone === 'warning'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-sky-50 text-sky-700',
                )}
              >
                {urgentTone === 'danger' ? (
                  <AlertTriangle className="size-4" />
                ) : (
                  <CalendarClock className="size-4" />
                )}
              </span>
            </div>

            {dispatchStats.urgentEntry ? (
              <>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <span className="truncate font-mono text-xs font-bold text-slate-900">
                    {dispatchStats.urgentEntry.task.projectCode}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      'rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums',
                      urgentTone === 'danger'
                        ? 'border-rose-200 bg-rose-100 text-rose-700'
                        : urgentTone === 'warning'
                          ? 'border-amber-200 bg-amber-100 text-amber-800'
                          : 'border-sky-200 bg-sky-50 text-sky-800',
                    )}
                  >
                    {dispatchStats.urgentEntry.meta.label}
                  </span>
                  <span className="truncate text-[11px] tabular-nums text-slate-500">
                    {formatDate(dispatchStats.urgentEntry.task.deadline)}
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Aman
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Tidak ada tenggat aktif
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/90 bg-white shadow-xs">
        <CardContent className="space-y-2.5 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-md bg-slate-900 text-sky-300">
                <ReceiptText className="size-3.5" />
              </span>
              <span className="text-xs font-semibold text-slate-900">
                Status Reimburse Pribadi
              </span>
            </div>
            <Link
              to="/field/expenses"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
            >
              Kelola
              <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 px-3 py-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium text-amber-800">
                  Menunggu
                </span>
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-800">
                  {expensesPending ? '...' : `${expenseStats.pendingCount}x`}
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-bold tabular-nums text-slate-900">
                {expensesPending
                  ? 'Memuat...'
                  : formatCompactCurrency(expenseStats.pendingAmount)}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-3 py-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium text-emerald-800">
                  Disetujui
                </span>
                <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-800">
                  {expensesPending ? '...' : `${expenseStats.approvedCount}x`}
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-bold tabular-nums text-slate-900">
                {expensesPending
                  ? 'Memuat...'
                  : formatCompactCurrency(expenseStats.approvedAmount)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
