import {
  AlertTriangle,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { ExpenseApprovalCard } from '@/components/finance/expense-approval-card'
import { ExpenseDetailPanel } from '@/components/finance/expense-detail-panel'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFinanceExpenses } from '@/hooks/use-finance'
import {
  EXPENSE_STATUS_LABELS,
  getExpenseCategoryLabel,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expenses'
import type { ExpenseStatus } from '@/types/projects'

type TabKey = 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'

const TAB_ORDER: { key: TabKey; label: string }[] = [
  { key: 'PENDING', label: EXPENSE_STATUS_LABELS.PENDING },
  { key: 'APPROVED', label: EXPENSE_STATUS_LABELS.APPROVED },
  { key: 'REJECTED', label: EXPENSE_STATUS_LABELS.REJECTED },
  { key: 'ALL', label: 'Semua' },
]

function isExpenseInBudgetWarning(expense: ExpenseSummary): boolean {
  const budget = expense.projectBudgetSummary
  const estimatedCost =
    budget?.estimatedCost ?? expense.project.estimatedCost ?? 0
  if (estimatedCost <= 0) {
    return false
  }
  const approvedTotal = budget?.approvedExpensesTotal ?? 0
  const currentAbsorption =
    budget?.absorptionPercent ??
    Math.round((approvedTotal / estimatedCost) * 100)
  const projectedTotal =
    expense.status === 'PENDING'
      ? approvedTotal + expense.amount
      : approvedTotal
  const projectedAbsorption = Math.round((projectedTotal / estimatedCost) * 100)
  return Math.max(currentAbsorption, projectedAbsorption) >= 80
}

function DetailPlaceholder() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
        <ClipboardCheck className="size-6" />
      </span>
      <p className="text-sm font-semibold text-slate-900">
        Pilih klaim untuk ditinjau
      </p>
      <p className="max-w-xs text-xs text-slate-500">
        Detail klaim, serapan anggaran SPK, foto struk, serta aksi setujui atau
        tolak akan tampil di sini.
      </p>
    </div>
  )
}

export function FinanceExpensesPage() {
  const { data: expenses = [], isPending, isFetching, refetch } =
    useFinanceExpenses()
  const [tab, setTab] = useState<TabKey>('PENDING')
  const [search, setSearch] = useState('')
  const [onlyBudgetWarning, setOnlyBudgetWarning] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const keyword = search.trim().toLowerCase()

  const counts = useMemo(() => {
    const result: Record<TabKey, number> = {
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      ALL: expenses.length,
    }
    for (const expense of expenses) {
      result[expense.status as ExpenseStatus] += 1
    }
    return result
  }, [expenses])

  const pendingBudgetWarningCount = useMemo(
    () =>
      expenses.filter(
        (expense) =>
          expense.status === 'PENDING' && isExpenseInBudgetWarning(expense),
      ).length,
    [expenses],
  )

  const filtered = useMemo(
    () =>
      expenses.filter((expense) => {
        if (tab !== 'ALL' && expense.status !== tab) {
          return false
        }
        if (onlyBudgetWarning && !isExpenseInBudgetWarning(expense)) {
          return false
        }
        if (!keyword) {
          return true
        }
        const categoryLabel = getExpenseCategoryLabel(expense.category)
        return (
          expense.category.toLowerCase().includes(keyword) ||
          categoryLabel.toLowerCase().includes(keyword) ||
          expense.description.toLowerCase().includes(keyword) ||
          expense.project.projectCode.toLowerCase().includes(keyword) ||
          expense.project.title.toLowerCase().includes(keyword) ||
          expense.project.client.companyName.toLowerCase().includes(keyword) ||
          expense.submittedBy.fullName.toLowerCase().includes(keyword)
        )
      }),
    [expenses, tab, onlyBudgetWarning, keyword],
  )

  const selectedExpense =
    expenses.find((expense) => expense.id === selectedId) ?? null

  const isDesktopViewport = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 1024px)').matches

  const handleSelect = (id: string) => {
    setSelectedId(id)
    if (!isDesktopViewport()) {
      setMobileOpen(true)
    }
  }

  const resetSelection = () => {
    setSelectedId(null)
    setMobileOpen(false)
  }

  const detailContent = selectedExpense ? (
    <ExpenseDetailPanel
      expense={selectedExpense}
      onResolved={resetSelection}
    />
  ) : null

  const emptyTitle =
    tab === 'PENDING'
      ? 'Tidak ada klaim menunggu'
      : tab === 'APPROVED'
        ? 'Belum ada klaim disetujui'
        : tab === 'REJECTED'
          ? 'Belum ada klaim ditolak'
          : 'Belum ada klaim biaya'

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat klaim biaya...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Verifikasi &amp; Approval Klaim Biaya
          </h1>
          <p className="text-sm text-slate-500">
            Periksa klaim biaya MEP/HVAC, serapan anggaran SPK, serta foto struk
            sebelum disetujui.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-2 border-slate-200 bg-white"
        >
          <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </header>

      {pendingBudgetWarningCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0 text-amber-600" />
            <span>
              Terdapat{' '}
              <strong className="font-semibold">
                {pendingBudgetWarningCount} klaim pending
              </strong>{' '}
              pada proyek dengan serapan biaya ≥ 80% estimasi SPK (soft warning,
              tetap dapat disetujui/ditolak).
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOnlyBudgetWarning((prev) => !prev)}
            className={cn(
              'h-7 text-xs',
              onlyBudgetWarning
                ? 'border-amber-400 bg-amber-100 font-semibold text-amber-900'
                : 'border-amber-300 bg-white text-amber-800 hover:bg-amber-100',
            )}
          >
            {onlyBudgetWarning ? 'Tampilkan semua klaim' : 'Filter zona warning'}
          </Button>
        </div>
      ) : null}

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as TabKey)
          resetSelection()
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList variant="line">
            {TAB_ORDER.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                {item.label}
                <span
                  className={cn(
                    'ml-1 rounded-full px-1.5 text-[10px] font-bold',
                    item.key === 'PENDING'
                      ? 'bg-amber-100 text-amber-700'
                      : item.key === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : item.key === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-slate-100 text-slate-600',
                  )}
                >
                  {counts[item.key]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari proyek, kategori MEP, atau pengaju..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
          <Card className="border border-slate-200 shadow-sm">
            <CardContent className="flex max-h-[calc(100vh-16rem)] flex-col gap-2 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                    <ClipboardCheck className="size-5" />
                  </span>
                  <p className="text-sm font-semibold text-slate-900">
                    {emptyTitle}
                  </p>
                  <p className="max-w-xs text-xs text-slate-500">
                    {keyword || onlyBudgetWarning
                      ? 'Coba kata kunci lain atau reset filter warning.'
                      : 'Tidak ada data pada filter ini.'}
                  </p>
                </div>
              ) : (
                filtered.map((expense) => (
                  <ExpenseApprovalCard
                    key={expense.id}
                    expense={expense}
                    isSelected={expense.id === selectedId}
                    onSelect={() => handleSelect(expense.id)}
                  />
                ))
              )}
            </CardContent>
          </Card>

          <Card className="hidden border border-slate-200 shadow-sm lg:sticky lg:top-20 lg:flex lg:h-[calc(100vh-10rem)]">
            <CardContent className="h-full min-h-0 p-0">
              {detailContent ?? <DetailPlaceholder />}
            </CardContent>
          </Card>
        </div>
      </Tabs>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full p-0 sm:max-w-md"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Detail Klaim Biaya</SheetTitle>
            <SheetDescription>
              Tinjau klaim biaya dan pilih tindakan persetujuan.
            </SheetDescription>
          </SheetHeader>
          {detailContent ?? <DetailPlaceholder />}
        </SheetContent>
      </Sheet>
    </div>
  )
}
