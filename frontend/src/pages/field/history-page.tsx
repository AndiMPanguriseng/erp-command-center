import {
  Activity,
  CheckSquare,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  RefreshCw,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/use-auth'
import { useExpenses, useFieldTasks } from '@/hooks/use-field'
import { openAttachment } from '@/lib/attachments'
import { formatCurrency, formatDate } from '@/lib/format'
import { getInitials } from '@/lib/role'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  SERVICE_TYPE_LABELS,
  getExpenseCategoryLabel,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { cn } from '@/lib/utils'

type HistoryTab = 'expenses' | 'progress'

function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.min(100, Math.max(0, Math.round(value)))
}

export function HistoryPage() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<HistoryTab>('expenses')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const {
    data: tasks,
    isPending: tasksPending,
    isFetching: tasksFetching,
    refetch: refetchTasks,
  } = useFieldTasks()
  const {
    data: expenses,
    isPending: expensesPending,
    isFetching: expensesFetching,
    refetch: refetchExpenses,
  } = useExpenses()

  const sortedTasks = useMemo(() => {
    return [...(tasks ?? [])].sort(
      (a, b) => b.progressPercent - a.progressPercent,
    )
  }, [tasks])

  const sortedExpenses = useMemo(() => {
    return [...(expenses ?? [])].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }, [expenses])

  const approvedExpenseCount = useMemo(
    () => (expenses ?? []).filter((item) => item.status === 'APPROVED').length,
    [expenses],
  )

  const isRefreshing = tasksFetching || expensesFetching

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
    } catch {
      toast.error('Gagal keluar dari sesi')
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (tasksPending || expensesPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mobile-glass flex flex-col items-center gap-3 rounded-3xl px-8 py-6">
          <Loader2 className="size-7 animate-spin text-brand-cyan" />
          <p className="text-xs font-semibold text-ink-secondary">
            Memuat riwayat &amp; profil...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Top Frosted Profile Summary Glass Card */}
      <section className="mobile-glass flex items-center gap-3.5 rounded-3xl p-4">
        <div className="brand-grad flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-white text-base font-extrabold text-white shadow-cta">
          {getInitials(user?.fullName ?? 'Teknisi Lapangan')}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="truncate text-base font-extrabold text-ink-primary">
              {user?.fullName ?? 'Staf Lapangan'}
            </h2>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => void handleLogout()}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800 transition-colors hover:bg-rose-100 disabled:opacity-50"
            >
              <LogOut className="size-3.5" />
              <span>{isLoggingOut ? '...' : 'Keluar'}</span>
            </button>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-block rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-900">
              TEKNISI LAPANGAN
            </span>
            {user?.email ? (
              <span className="truncate text-[11px] font-medium text-ink-muted">
                {user.email}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-ink-secondary tabular-nums">
            {tasks?.length ?? 0} SPK Ditugaskan • {approvedExpenseCount} Klaim
            Disetujui
          </p>
        </div>
      </section>

      {/* Frosted Segmented Pill Switcher + Refresh */}
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter riwayat teknisi"
          className="mobile-glass grid flex-1 grid-cols-2 gap-1 rounded-full p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'expenses'}
            onClick={() => setActiveTab('expenses')}
            className={cn(
              'h-10 rounded-full text-xs transition-all',
              activeTab === 'expenses'
                ? 'brand-grad font-bold text-white shadow-cta'
                : 'font-semibold text-ink-secondary hover:bg-sky-50/70',
            )}
          >
            Riwayat Klaim ({sortedExpenses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'progress'}
            onClick={() => setActiveTab('progress')}
            className={cn(
              'h-10 rounded-full text-xs transition-all',
              activeTab === 'progress'
                ? 'brand-grad font-bold text-white shadow-cta'
                : 'font-semibold text-ink-secondary hover:bg-sky-50/70',
            )}
          >
            Log Progres ({sortedTasks.length})
          </button>
        </div>

        <button
          type="button"
          aria-label="Segarkan riwayat"
          onClick={() => {
            void refetchTasks()
            void refetchExpenses()
          }}
          className="mobile-glass flex size-12 shrink-0 items-center justify-center rounded-full text-ink-secondary transition-colors hover:text-brand-cyan"
        >
          <RefreshCw
            className={cn('size-4', isRefreshing && 'animate-spin')}
          />
        </button>
      </div>

      {/* Vertical Feed */}
      {activeTab === 'expenses' ? (
        <section className="flex flex-col gap-3">
          {sortedExpenses.length === 0 ? (
            <div className="mobile-glass flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
              <FileText className="size-8 text-ink-muted" />
              <p className="mt-2 text-xs font-bold text-ink-primary">
                Belum ada riwayat klaim biaya
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Klaim biaya lapangan yang Anda kirim akan muncul di sini.
              </p>
            </div>
          ) : (
            sortedExpenses.map((expense) => {
              const isRejected = expense.status === 'REJECTED'
              const statusLabel =
                expense.status === 'PENDING'
                  ? 'Menunggu Finance'
                  : EXPENSE_STATUS_LABELS[expense.status]

              return (
                <article
                  key={expense.id}
                  className={cn(
                    'mobile-glass flex flex-col gap-2 rounded-2xl p-4',
                    isRejected && 'border-l-4 border-l-sem-danger',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-ink-primary">
                        {getExpenseCategoryLabel(expense.category)} •{' '}
                        <span className="font-mono text-brand-cyan">
                          {expense.project.projectCode}
                        </span>
                      </p>
                      <p className="mt-0.5 font-mono text-base font-extrabold text-ink-primary tabular-nums">
                        {formatCurrency(Number(expense.amount))}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-ink-secondary">
                        {expense.description}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                            EXPENSE_STATUS_BADGES[expense.status],
                          )}
                        >
                          {statusLabel}
                        </span>
                        <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                          {formatDate(expense.createdAt)}
                        </span>
                      </div>
                    </div>

                    {isStoragePath(expense.receiptUrl) ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isStoragePath(expense.receiptUrl)) {
                            return
                          }
                          openAttachment(expense.receiptUrl).catch((error) =>
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Gagal membuka struk',
                            ),
                          )
                        }}
                        aria-label="Lihat struk klaim"
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-brand-cyan transition-colors hover:bg-sky-100"
                      >
                        <ExternalLink className="size-4" />
                      </button>
                    ) : null}
                  </div>

                  {isRejected && expense.rejectionReason ? (
                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-900">
                      Alasan Finance: {expense.rejectionReason}
                    </p>
                  ) : null}
                </article>
              )
            })
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          {sortedTasks.length === 0 ? (
            <div className="mobile-glass flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
              <Activity className="size-8 text-ink-muted" />
              <p className="mt-2 text-xs font-bold text-ink-primary">
                Belum ada log progres SPK
              </p>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Progres SPK yang Anda kerjakan akan tercatat otomatis di sini.
              </p>
            </div>
          ) : (
            sortedTasks.map((task) => {
              const pct = clampProgress(task.progressPercent)
              const isPm = task.serviceType === 'PREVENTIVE_MAINTENANCE'
              return (
                <article
                  key={task.id}
                  className="mobile-glass flex flex-col gap-2.5 rounded-2xl p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-ink-primary">
                          {task.projectCode}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-bold',
                            isPm
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-sky-100 text-sky-900',
                          )}
                        >
                          {isPm
                            ? 'PM Retainer'
                            : SERVICE_TYPE_LABELS[task.serviceType]}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-snug font-extrabold text-ink-primary">
                        {task.title}
                      </p>
                      <p className="truncate text-[11px] font-medium text-ink-secondary">
                        {task.clientName}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-mono text-sm font-extrabold text-brand-cyan tabular-nums">
                        {pct}%
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                          PROJECT_STATUS_BADGES[task.status],
                        )}
                      >
                        {PROJECT_STATUS_LABELS[task.status]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          pct >= 100 ? 'bg-sem-success' : 'brand-grad',
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <CheckSquare className="size-3.5 text-brand-cyan" />
                        {task.checklistSummary.completed}/
                        {task.checklistSummary.total} checklist
                      </span>
                      <span className="font-mono tabular-nums">
                        {task.deadline
                          ? `Tenggat ${formatDate(task.deadline)}`
                          : 'Tanpa tenggat'}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </section>
      )}
    </div>
  )
}
