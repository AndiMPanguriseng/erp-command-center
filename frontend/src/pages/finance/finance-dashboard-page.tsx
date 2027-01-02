import {
  Banknote,
  CalendarClock,
  Layers,
  Plus,
  ReceiptText,
  RefreshCw,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AgingBuckets } from '@/components/finance/aging-buckets'
import { BudgetWatchCard } from '@/components/finance/budget-watch-card'
import { CashFlowChart } from '@/components/finance/cash-flow-chart'
import { InvoiceBillingDialog } from '@/components/finance/invoice-billing-dialog'
import { PaymentFormSheet } from '@/components/finance/payment-form-sheet'
import { TopOverdueCard } from '@/components/finance/top-overdue-card'
import { UnbilledRevenueCard } from '@/components/finance/unbilled-revenue-card'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFinanceExpenses, useInvoices } from '@/hooks/use-finance'
import { useDashboardSummary } from '@/hooks/use-owner-dashboard'
import {
  buildCashFlowSeries,
  countPayments,
  isInvoiceDueWithinWeek,
  isInvoiceOverdue,
  summarizeReceivables,
  sumOpenReceivables,
  sumPayments,
} from '@/lib/finance'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { InvoiceRecord } from '@/types/finance'

export function FinanceDashboardPage() {
  const summaryQuery = useDashboardSummary()
  const invoicesQuery = useInvoices()
  const expensesQuery = useFinanceExpenses()
  const [billingInvoice, setBillingInvoice] = useState<InvoiceRecord | null>(
    null,
  )
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string | null>(null)

  const invoices = invoicesQuery.data ?? []
  const expenses = expensesQuery.data ?? []
  const summary = summaryQuery.data

  const isLoading =
    summaryQuery.isLoading || invoicesQuery.isLoading || expensesQuery.isLoading
  const isFetching =
    summaryQuery.isFetching ||
    invoicesQuery.isFetching ||
    expensesQuery.isFetching
  const hasError =
    summaryQuery.isError || invoicesQuery.isError || expensesQuery.isError

  const openInvoices = invoices.filter(
    (invoice) => invoice.status !== 'PAID' && invoice.remaining > 0,
  )
  const totalReceivables =
    summary?.pendingReceivables ?? sumOpenReceivables(invoices)
  const paymentsTotal = sumPayments(invoices)
  const paymentCount = countPayments(invoices)

  const unbilledProjects = summary?.unbilledProjects ?? []
  const unbilledRevenueTotal =
    summary?.unbilledRevenueTotal ??
    unbilledProjects.reduce((total, item) => total + item.unbilledAmount, 0)

  const pendingExpenses = expenses.filter(
    (expense) => expense.status === 'PENDING',
  )
  const pendingExpenseTotal = pendingExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  )

  const dueThisWeek = openInvoices.filter((invoice) =>
    isInvoiceDueWithinWeek(invoice),
  )
  const dueThisWeekTotal = dueThisWeek.reduce(
    (total, invoice) => total + invoice.remaining,
    0,
  )

  const overdueInvoices = openInvoices.filter((invoice) =>
    isInvoiceOverdue(invoice),
  )
  const overdueTotal = overdueInvoices.reduce(
    (total, invoice) => total + invoice.remaining,
    0,
  )

  const cashFlow = useMemo(
    () => buildCashFlowSeries(invoices, expenses),
    [invoices, expenses],
  )
  const agingBuckets = useMemo(() => summarizeReceivables(invoices), [invoices])

  const hasActions =
    pendingExpenses.length > 0 ||
    overdueInvoices.length > 0 ||
    unbilledProjects.length > 0 ||
    dueThisWeek.length > 0

  const handleRefresh = () => {
    summaryQuery.refetch()
    invoicesQuery.refetch()
    expensesQuery.refetch()
  }

  const handleOpenPayment = (invoice: InvoiceRecord) => {
    setPaymentInvoiceId(invoice.id)
    setPaymentOpen(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              Dashboard Keuangan
            </h1>
            <span className="rounded-full border border-emerald-200 bg-emerald-100/90 px-3 py-0.5 text-[11px] font-bold text-emerald-900">
              FINANCE
            </span>
          </div>
          <p className="text-xs font-medium text-ink-muted sm:text-sm">
            Pantau kas masuk, unbilled revenue proyek MEP/HVAC, piutang AR, dan
            pengawasan anggaran.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw
              className={cn('size-4', isFetching && 'animate-spin')}
            />
            Segarkan
          </Button>
          <Link
            to="/finance/invoices"
            className="brand-grad inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-white shadow-cta transition-opacity hover:opacity-95"
          >
            <Plus className="size-4" />
            Buat Invoice Termin
          </Link>
        </div>
      </header>

      {hasError ? (
        <Card className="border-rose-200 bg-rose-50/80">
          <CardHeader>
            <CardTitle className="text-base font-bold text-rose-800">
              Gagal memuat data keuangan
            </CardTitle>
            <CardDescription className="text-xs text-rose-700">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={handleRefresh}
              className="gap-2 border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Top Bento KPI Row (4 glass cards) */}
      <section
        aria-label="Ringkasan KPI Keuangan"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Link
          to="/finance/invoices"
          className="bento-glass flex flex-col gap-2 rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-300/90"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Kas Masuk Tercatat
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
              Terverifikasi
            </span>
          </div>
          {isLoading ? (
            <div className="h-7 w-36 animate-pulse rounded-xl bg-white/80" />
          ) : (
            <p className="font-mono text-xl font-bold text-ink-primary tabular-nums">
              {formatCurrency(paymentsTotal)}
            </p>
          )}
          <p className="text-[11px] font-medium text-ink-muted">
            {paymentCount} pembayaran terverifikasi
          </p>
        </Link>

        <Link
          to="/finance/invoices"
          className="bento-glass flex flex-col gap-2 rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-sky-300/90"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Unbilled Revenue
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
              Siap Tagih
            </span>
          </div>
          {isLoading ? (
            <div className="h-7 w-36 animate-pulse rounded-xl bg-white/80" />
          ) : (
            <p className="font-mono text-xl font-bold text-brand-cyan tabular-nums">
              {formatCurrency(unbilledRevenueTotal)}
            </p>
          )}
          <p className="text-[11px] font-medium text-ink-muted">
            {unbilledProjects.length} proyek progres ≥ 80% / selesai
          </p>
        </Link>

        <Link
          to="/finance/receivables?filter=overdue"
          className="bento-glass flex flex-col gap-2 rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-rose-300/90"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Piutang Jatuh Tempo
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                overdueInvoices.length > 0
                  ? 'bg-rose-100 text-rose-900'
                  : 'bg-emerald-100 text-emerald-900',
              )}
            >
              {overdueInvoices.length > 0 ? 'Overdue' : 'Aman'}
            </span>
          </div>
          {isLoading ? (
            <div className="h-7 w-36 animate-pulse rounded-xl bg-white/80" />
          ) : (
            <p
              className={cn(
                'font-mono text-xl font-bold tabular-nums',
                overdueTotal > 0 ? 'text-sem-danger' : 'text-ink-primary',
              )}
            >
              {formatCurrency(overdueTotal)}
            </p>
          )}
          <p className="text-[11px] font-medium text-ink-muted">
            {overdueInvoices.length} invoice overdue • Total AR{' '}
            <span className="font-mono font-semibold text-ink-secondary">
              {formatCompactCurrency(totalReceivables)}
            </span>
          </p>
        </Link>

        <Link
          to="/finance/expenses"
          className="bento-glass flex flex-col gap-2 rounded-3xl p-5 transition-all hover:-translate-y-0.5 hover:border-amber-300/90"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Klaim Biaya Menunggu
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
              Perlu Cek
            </span>
          </div>
          {isLoading ? (
            <div className="h-7 w-32 animate-pulse rounded-xl bg-white/80" />
          ) : (
            <>
              <p className="font-mono text-xl font-bold text-ink-primary tabular-nums">
                {pendingExpenses.length} Klaim
              </p>
              <p className="font-mono text-xs font-semibold text-amber-800 tabular-nums">
                {formatCurrency(pendingExpenseTotal)}
              </p>
            </>
          )}
        </Link>
      </section>

      {/* Quick Priority Strip when actions exist */}
      {!isLoading && hasActions ? (
        <section
          aria-label="Prioritas Tindakan Finance"
          className="glass-mini flex flex-wrap items-center gap-2.5 rounded-3xl px-4 py-3"
        >
          <span className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">
            Prioritas Hari Ini:
          </span>
          {pendingExpenses.length > 0 ? (
            <Link
              to="/finance/expenses"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              <ReceiptText className="size-3.5 text-sem-warning" />
              <span>{pendingExpenses.length} Approval Biaya</span>
              <span className="font-mono font-bold tabular-nums">
                ({formatCompactCurrency(pendingExpenseTotal)})
              </span>
            </Link>
          ) : null}
          {overdueInvoices.length > 0 ? (
            <Link
              to="/finance/receivables?filter=overdue"
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/90 bg-rose-50/90 px-3 py-1 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100"
            >
              <Banknote className="size-3.5 text-sem-danger" />
              <span>{overdueInvoices.length} Overdue</span>
              <span className="font-mono font-bold tabular-nums">
                ({formatCompactCurrency(overdueTotal)})
              </span>
            </Link>
          ) : null}
          {dueThisWeek.length > 0 ? (
            <Link
              to="/finance/invoices?due=week"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-sky-50/90 px-3 py-1 text-xs font-semibold text-sky-900 transition-colors hover:bg-sky-100"
            >
              <CalendarClock className="size-3.5 text-brand-cyan" />
              <span>{dueThisWeek.length} Jatuh Tempo ≤ 7 hr</span>
              <span className="font-mono font-bold tabular-nums">
                ({formatCompactCurrency(dueThisWeekTotal)})
              </span>
            </Link>
          ) : null}
          {unbilledProjects.length > 0 ? (
            <Link
              to={`/finance/invoices?projectId=${encodeURIComponent(unbilledProjects[0].projectId)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-white/90 px-3 py-1 text-xs font-semibold text-brand-cyan transition-colors hover:bg-sky-50"
            >
              <Layers className="size-3.5" />
              <span>{unbilledProjects.length} SPK Siap Tagih</span>
            </Link>
          ) : null}
        </section>
      ) : null}

      {/* Middle Bento Split (7 cols / 5 cols) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CashFlowChart
            data={cashFlow}
            isLoading={isLoading}
            title="Arus Kas Masuk vs Biaya Disetujui"
            description="6 bulan terakhir — pembayaran terverifikasi vs klaim biaya disetujui"
            footer={
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink-primary">
                    Aging Piutang (Accounts Receivable)
                  </span>
                  <Link
                    to="/finance/receivables"
                    className="text-xs font-semibold text-brand-cyan hover:underline"
                  >
                    Lihat Detail →
                  </Link>
                </div>
                <AgingBuckets
                  buckets={agingBuckets}
                  isLoading={isLoading}
                  compact
                />
              </div>
            }
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <UnbilledRevenueCard
            projects={unbilledProjects}
            totalUnbilled={unbilledRevenueTotal}
            isLoading={isLoading}
          />
          <BudgetWatchCard expenses={expenses} isLoading={isLoading} />
        </div>
      </section>

      {/* Bottom Full-Width Bento Card: Top Piutang Jatuh Tempo */}
      <section>
        <TopOverdueCard
          invoices={invoices}
          isLoading={isLoading}
          onBillInvoice={(invoice) => setBillingInvoice(invoice)}
          onPayInvoice={handleOpenPayment}
        />
      </section>

      <InvoiceBillingDialog
        invoice={billingInvoice}
        onOpenChange={(open) => {
          if (!open) {
            setBillingInvoice(null)
          }
        }}
      />

      <PaymentFormSheet
        open={paymentOpen}
        onOpenChange={(open) => {
          setPaymentOpen(open)
          if (!open) {
            setPaymentInvoiceId(null)
          }
        }}
        invoices={invoices}
        initialInvoiceId={paymentInvoiceId}
      />
    </div>
  )
}
