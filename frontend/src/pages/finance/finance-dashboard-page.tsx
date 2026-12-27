import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  Layers,
  ReceiptText,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { BudgetWatchCard } from '@/components/finance/budget-watch-card'
import { CashFlowChart } from '@/components/finance/cash-flow-chart'
import { InvoiceBillingDialog } from '@/components/finance/invoice-billing-dialog'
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
  sumOpenReceivables,
  sumPayments,
} from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { InvoiceRecord } from '@/types/finance'

function ActionRow({
  icon: Icon,
  title,
  description,
  actionLabel,
  to,
  tone,
}: {
  icon: LucideIcon
  title: string
  description: string
  actionLabel: string
  to: string
  tone: 'amber' | 'rose' | 'sky'
}) {
  const iconClass =
    tone === 'rose'
      ? 'border-rose-200 bg-rose-50 text-rose-600'
      : tone === 'amber'
        ? 'border-amber-200 bg-amber-50 text-amber-600'
        : 'border-sky-200 bg-sky-50 text-sky-700'
  const linkClass =
    tone === 'rose'
      ? 'bg-rose-600 text-white hover:bg-rose-700'
      : tone === 'amber'
        ? 'bg-amber-500 text-white hover:bg-amber-600'
        : 'bg-sky-700 text-white hover:bg-sky-800'

  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span
          className={cn(
            'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border',
            iconClass,
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900">{title}</p>
          <p className="text-[11px] text-slate-500">{description}</p>
        </div>
      </div>
      <Link
        to={to}
        className={cn(
          'inline-flex h-7 shrink-0 items-center rounded-lg px-2.5 text-xs font-semibold transition-colors',
          linkClass,
        )}
      >
        {actionLabel}
      </Link>
    </li>
  )
}

export function FinanceDashboardPage() {
  const summaryQuery = useDashboardSummary()
  const invoicesQuery = useInvoices()
  const expensesQuery = useFinanceExpenses()
  const [billingInvoice, setBillingInvoice] = useState<InvoiceRecord | null>(
    null,
  )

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

  const cashFlow = buildCashFlowSeries(invoices, expenses)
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

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Keuangan &amp; Rekonsiliasi
          </h1>
          <p className="text-sm text-slate-500">
            Pantau piutang, unbilled revenue proyek MEP/HVAC, arus kas, dan
            pengawasan anggaran hari ini.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isFetching}
          className="gap-2 border-slate-200 bg-white"
        >
          <RefreshCw
            className={cn('size-4', isFetching && 'animate-spin')}
          />
          Segarkan
        </Button>
      </header>

      {hasError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-rose-700">
              Gagal memuat data keuangan
            </CardTitle>
            <CardDescription className="text-xs text-rose-600">
              Terjadi kendala saat menghubungi server. Periksa koneksi lalu coba
              lagi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="outline"
              onClick={handleRefresh}
              className="gap-2 border-rose-300 bg-white text-rose-700 hover:bg-rose-100"
            >
              <RefreshCw className="size-4" />
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard
          title="Total Piutang (AR)"
          value={formatCurrency(totalReceivables)}
          hint={`${openInvoices.length} invoice terbuka`}
          icon={Banknote}
          tone="amber"
          isLoading={isLoading}
        />
        <KpiCard
          title="Unbilled Revenue"
          value={formatCurrency(unbilledRevenueTotal)}
          hint={`${unbilledProjects.length} proyek siap ditagih`}
          icon={Layers}
          isLoading={isLoading}
        />
        <KpiCard
          title="Jatuh Tempo Minggu Ini"
          value={formatCurrency(dueThisWeekTotal)}
          hint={`${dueThisWeek.length} invoice dalam 7 hari ke depan`}
          icon={CalendarClock}
          tone="rose"
          isLoading={isLoading}
        />
        <KpiCard
          title="Biaya Menunggu Approval"
          value={formatCurrency(pendingExpenseTotal)}
          hint={`${pendingExpenses.length} klaim menunggu verifikasi`}
          icon={ReceiptText}
          tone="amber"
          isLoading={isLoading}
        />
        <KpiCard
          title="Pembayaran Masuk"
          value={formatCurrency(paymentsTotal)}
          hint={`${paymentCount} transaksi tercatat`}
          icon={Wallet}
          tone="emerald"
          isLoading={isLoading}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CashFlowChart data={cashFlow} isLoading={isLoading} />
        </div>

        <Card className="border border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Perlu Tindakan
            </CardTitle>
            <CardDescription className="text-xs">
              Prioritas rekonsiliasi yang menunggu langkah Finance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-16 w-full animate-pulse rounded-lg bg-slate-100"
                  />
                ))}
              </div>
            ) : !hasActions ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                  <CheckCircle2 className="size-5" />
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  Semua beres
                </p>
                <p className="max-w-xs text-xs text-slate-500">
                  Tidak ada approval biaya, invoice jatuh tempo, atau proyek
                  siap tagih yang menunggu tindakan saat ini.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {pendingExpenses.length > 0 ? (
                  <ActionRow
                    icon={ReceiptText}
                    title="Approval Biaya"
                    description={`${pendingExpenses.length} klaim menunggu • ${formatCurrency(pendingExpenseTotal)}`}
                    actionLabel="Tinjau"
                    to="/finance/expenses"
                    tone="amber"
                  />
                ) : null}
                {overdueInvoices.length > 0 ? (
                  <ActionRow
                    icon={Banknote}
                    title="Invoice Jatuh Tempo"
                    description={`${overdueInvoices.length} invoice terlambat • ${formatCurrency(overdueTotal)}`}
                    actionLabel="Tagih"
                    to="/finance/receivables?filter=overdue"
                    tone="rose"
                  />
                ) : null}
                {unbilledProjects.length > 0 ? (
                  <ActionRow
                    icon={Layers}
                    title="Proyek Siap Tagih"
                    description={`${unbilledProjects.length} proyek ≥80%/selesai • ${formatCurrency(unbilledRevenueTotal)}`}
                    actionLabel="Terbitkan"
                    to={`/finance/invoices?projectId=${encodeURIComponent(unbilledProjects[0].projectId)}`}
                    tone="sky"
                  />
                ) : null}
                {dueThisWeek.length > 0 ? (
                  <ActionRow
                    icon={CalendarClock}
                    title="Jatuh Tempo Minggu Ini"
                    description={`${dueThisWeek.length} invoice jatuh tempo ≤ 7 hari • ${formatCurrency(dueThisWeekTotal)}`}
                    actionLabel="Periksa"
                    to="/finance/invoices?due=week"
                    tone="sky"
                  />
                ) : null}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UnbilledRevenueCard
          projects={unbilledProjects}
          totalUnbilled={unbilledRevenueTotal}
          isLoading={isLoading}
        />
        <TopOverdueCard
          invoices={invoices}
          isLoading={isLoading}
          onBillInvoice={(invoice) => setBillingInvoice(invoice)}
        />
        <BudgetWatchCard expenses={expenses} isLoading={isLoading} />
      </section>

      <InvoiceBillingDialog
        invoice={billingInvoice}
        onOpenChange={(open) => {
          if (!open) {
            setBillingInvoice(null)
          }
        }}
      />
    </div>
  )
}
