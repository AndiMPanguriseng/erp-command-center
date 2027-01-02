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
    <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-sky-100/80 text-brand-cyan">
        <ClipboardCheck className="size-6" />
      </span>
      <p className="text-sm font-bold text-ink-primary">
        Pilih klaim untuk ditinjau
      </p>
      <p className="max-w-xs text-xs text-ink-muted">
        Detail klaim, serapan anggaran SPK, foto struk, serta aksi setujui atau
        tolak akan tampil di panel ini.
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
        <Loader2 className="size-8 animate-spin text-brand-cyan" />
        <p className="mt-2 text-sm font-medium text-ink-muted">
          Memuat klaim biaya...
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Approval Klaim Biaya Lapangan
          </h1>
          <p className="text-xs font-medium text-ink-muted sm:text-sm">
            Verifikasi klaim biaya MEP/HVAC, serapan anggaran SPK, serta foto
            struk sebelum persetujuan.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-2"
        >
          <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </header>

      {pendingBudgetWarningCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="size-4 shrink-0 text-sem-warning" />
            <span>
              Terdapat{' '}
              <strong className="font-bold">
                {pendingBudgetWarningCount} klaim pending
              </strong>{' '}
              pada proyek dengan serapan biaya ≥ 80% estimasi SPK (soft warning,
              tetap dapat disetujui atau ditolak).
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => setOnlyBudgetWarning((prev) => !prev)}
            className={cn(
              'h-7 px-3 text-xs font-bold',
              onlyBudgetWarning
                ? 'border-amber-400 bg-amber-200/80 text-amber-950 hover:bg-amber-200'
                : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100',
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
          <TabsList className="w-full overflow-x-auto sm:w-fit">
            {TAB_ORDER.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                <span>{item.label}</span>
                <span className="ml-1 rounded-full bg-slate-900/10 px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums">
                  {counts[item.key]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari proyek, kategori MEP, atau pengaju..."
              className="h-10 rounded-full bg-white/85 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left Queue (5 cols) */}
          <div className="flex max-h-[calc(100vh-15rem)] flex-col gap-3 overflow-y-auto pr-0.5 lg:col-span-5">
            {filtered.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100/80 text-sem-success">
                    <ClipboardCheck className="size-5" />
                  </span>
                  <p className="text-sm font-bold text-ink-primary">
                    {emptyTitle}
                  </p>
                  <p className="max-w-xs text-xs text-ink-muted">
                    {keyword || onlyBudgetWarning
                      ? 'Coba kata kunci lain atau reset filter warning.'
                      : 'Tidak ada data pada filter ini.'}
                  </p>
                </CardContent>
              </Card>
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
          </div>

          {/* Right Verification Panel (7 cols) */}
          <Card className="hidden py-0 lg:sticky lg:top-6 lg:col-span-7 lg:flex lg:h-[calc(100vh-10rem)]">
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
          className="w-full p-0 sm:max-w-md sm:rounded-l-3xl"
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
