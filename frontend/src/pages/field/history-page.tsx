import {
  Activity,
  Clock,
  FileText,
  History,
  Loader2,
  MapPin,
  RefreshCw,
  ReceiptText,
} from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFieldTasks, useExpenses } from '@/hooks/use-field'
import { formatDate } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/use-auth'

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

  const recentLogs = useMemo(() => {
    return (tasks ?? [])
      .map((task) => ({
        id: `task-${task.id}`,
        type: 'task' as const,
        title: `SPK ${task.projectCode}`,
        subtitle: task.title,
        status: task.status,
        date: task.progressPercent >= 100 ? 'Selesai' : 'Berjalan',
        progress: task.progressPercent,
      }))
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 5)
  }, [tasks])

  const recentExpenses = useMemo(() => {
    return (expenses ?? [])
      .map((expense) => ({
        id: `expense-${expense.id}`,
        type: 'expense' as const,
        title: `Klaim ${expense.category}`,
        subtitle: `${expense.project.projectCode} — ${expense.project.title}`,
        status: expense.status,
        amount: expense.amount,
        date: formatDate(expense.createdAt),
      }))
      .slice(0, 5)
  }, [expenses])

  if (tasksPending || expensesPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat riwayat...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Riwayat</h1>
          <p className="text-sm text-slate-500">
            Riwayat progres tugas dan klaim biaya Anda.
          </p>
        </div>
        <Button
          onClick={() => {
            void refetchTasks()
            void refetchExpenses()
          }}
          variant="outline"
          size="sm"
        >
          <RefreshCw className="mr-1.5 h-4 w-4" />
          Segarkan
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Progres Tugas Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Activity className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Belum ada aktivitas progres
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <Card
                    key={log.id}
                    className="border-none bg-transparent p-2 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        <div>
                          <p className="text-xs font-medium text-slate-900">
                            {log.title}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {log.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-900">
                          {log.progress}%
                        </p>
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-[9px] font-semibold',
                            PROJECT_STATUS_BADGES[log.status],
                          )}
                        >
                          {PROJECT_STATUS_LABELS[log.status]}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Klaim Biaya Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {recentExpenses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <FileText className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500">
                  Belum ada klaim biaya
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentExpenses.map((expense) => (
                  <Card
                    key={expense.id}
                    className="border-none bg-transparent p-2 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ReceiptText className="h-4 w-4 text-slate-400" />
                        <div>
                          <p className="text-xs font-medium text-slate-900">
                            {expense.title}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {expense.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-slate-900">
                          Rp {Number(expense.amount).toLocaleString('id-ID')}
                        </p>
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded text-[9px] font-semibold',
                            EXPENSE_STATUS_BADGES[expense.status],
                          )}
                        >
                          {EXPENSE_STATUS_LABELS[expense.status]}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Profil Akun</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <History className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-sm font-medium text-slate-900">
                {user?.fullName ?? 'Staf Lapangan'}
              </p>
              <p className="text-xs text-slate-500">{user?.email ?? '-'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-sm font-medium text-slate-900">Peran</p>
              <p className="text-xs text-slate-500">Staf Lapangan</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-sm font-medium text-slate-900">
                Total Tugas
              </p>
              <p className="text-xs text-slate-500">
                {(tasks?.length ?? 0)} SPK ditugaskan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Activity className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-sm font-medium text-slate-900">
                Total Klaim
              </p>
              <p className="text-xs text-slate-500">
                {(expenses?.length ?? 0)} klaim diajukan
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
