import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useExpenses } from '@/hooks/use-field'
import { formatCompactCurrency } from '@/lib/format'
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

    for (const item of list) {
      const numericAmount = Number(item.amount)
      const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0
      if (item.status === 'PENDING') {
        pendingCount += 1
        pendingAmount += safeAmount
      }
    }

    return {
      pendingCount,
      pendingAmount,
    }
  }, [expenses])

  const urgentTone = dispatchStats.urgentEntry?.meta.tone ?? 'normal'
  const canSelectUrgent = Boolean(dispatchStats.urgentEntry && onSelectTask)

  return (
    <section
      aria-label="Ringkasan Dispatch Harian"
      className="grid grid-cols-3 gap-2.5"
    >
      {/* Strip 1: SPK Aktif */}
      <div className="mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center">
        <p className="font-mono text-lg leading-tight font-extrabold text-brand-cyan tabular-nums">
          {dispatchStats.activeCount}
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-ink-secondary">
          SPK Aktif
        </p>
        <p className="mt-0.5 max-w-full truncate font-mono text-[10px] font-medium text-ink-muted tabular-nums">
          {dispatchStats.totalChecklist > 0
            ? `${dispatchStats.completedChecklist}/${dispatchStats.totalChecklist} cek`
            : `${dispatchStats.completedCount} selesai`}
        </p>
      </div>

      {/* Strip 2: Deadline Terdekat */}
      <button
        type="button"
        disabled={!canSelectUrgent}
        onClick={() => {
          if (dispatchStats.urgentEntry && onSelectTask) {
            onSelectTask(dispatchStats.urgentEntry.task)
          }
        }}
        className={cn(
          'mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center transition-all focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none disabled:cursor-default',
          canSelectUrgent &&
            'cursor-pointer hover:border-sky-300 active:scale-[0.98]',
          urgentTone === 'danger' &&
            dispatchStats.urgentEntry &&
            'border-rose-200/90',
          urgentTone === 'warning' &&
            dispatchStats.urgentEntry &&
            'border-amber-200/90',
        )}
      >
        <p
          className={cn(
            'truncate text-xs leading-tight font-extrabold',
            !dispatchStats.urgentEntry
              ? 'text-sem-success'
              : urgentTone === 'danger'
                ? 'text-sem-danger'
                : urgentTone === 'warning'
                  ? 'text-amber-800'
                  : 'text-brand-cyan',
          )}
        >
          {dispatchStats.urgentEntry
            ? dispatchStats.urgentEntry.meta.label
            : 'Aman'}
        </p>
        <p className="mt-1 text-[11px] font-semibold text-ink-secondary">
          Deadline
        </p>
        <p className="mt-0.5 max-w-full truncate font-mono text-[10px] font-medium text-ink-muted">
          {dispatchStats.urgentEntry
            ? dispatchStats.urgentEntry.task.projectCode
            : 'Terkendali'}
        </p>
      </button>

      {/* Strip 3: Klaim Pending */}
      <Link
        to="/field/expenses"
        className="mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center transition-all hover:border-sky-300 focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none active:scale-[0.98]"
      >
        <p className="font-mono text-lg leading-tight font-extrabold text-ink-primary tabular-nums">
          {expensesPending ? '…' : expenseStats.pendingCount}
        </p>
        <p className="mt-0.5 text-[11px] font-semibold text-ink-secondary">
          Klaim Pending
        </p>
        <p className="mt-0.5 max-w-full truncate font-mono text-[10px] font-medium text-amber-800 tabular-nums">
          {expensesPending
            ? 'Memuat'
            : expenseStats.pendingAmount > 0
              ? formatCompactCurrency(expenseStats.pendingAmount)
              : 'Rp 0'}
        </p>
      </Link>
    </section>
  )
}
