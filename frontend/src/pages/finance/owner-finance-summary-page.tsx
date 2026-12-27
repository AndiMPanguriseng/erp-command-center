import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  RefreshCw,
  Scale,
} from 'lucide-react'
import { useMemo } from 'react'
import { AgingBuckets } from '@/components/finance/aging-buckets'
import { CashFlowChart } from '@/components/finance/cash-flow-chart'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useFinanceExpenses, useInvoices } from '@/hooks/use-finance'
import {
  useAllProjects,
  useDashboardSummary,
} from '@/hooks/use-owner-dashboard'
import {
  buildCashFlowSeries,
  countPayments,
  getDaysOverdue,
  summarizeReceivables,
  sumExpensesByStatus,
  sumPayments,
} from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'

export function OwnerFinanceSummaryPage() {
  const summaryQuery = useDashboardSummary()
  const invoicesQuery = useInvoices()
  const expensesQuery = useFinanceExpenses()
  const projectsQuery = useAllProjects()

  const invoices = invoicesQuery.data ?? []
  const expenses = expensesQuery.data ?? []
  const projects = projectsQuery.data ?? []

  const isLoading =
    summaryQuery.isLoading || invoicesQuery.isLoading || expensesQuery.isLoading
  const isFetching =
    summaryQuery.isFetching ||
    invoicesQuery.isFetching ||
    expensesQuery.isFetching ||
    projectsQuery.isFetching
  const hasError =
    summaryQuery.isError || invoicesQuery.isError || expensesQuery.isError

  const paymentsTotal = sumPayments(invoices)
  const approvedExpensesTotal = sumExpensesByStatus(expenses, 'APPROVED')
  const netCashFlow = paymentsTotal - approvedExpensesTotal

  const overdueInvoices = useMemo(
    () =>
      invoices.filter(
        (invoice) =>
          invoice.status !== 'PAID' &&
          invoice.remaining > 0 &&
          getDaysOverdue(invoice.dueDate) > 0,
      ),
    [invoices],
  )
  const overdueTotal = overdueInvoices.reduce(
    (total, invoice) => total + invoice.remaining,
    0,
  )

  const buckets = useMemo(() => summarizeReceivables(invoices), [invoices])
  const cashFlow = useMemo(
    () => buildCashFlowSeries(invoices, expenses),
    [invoices, expenses],
  )

  const topOverdue = useMemo(() => {
    const projectMap = new Map(projects.map((project) => [project.id, project]))
    return overdueInvoices
      .map((invoice) => ({
        invoice,
        daysOverdue: getDaysOverdue(invoice.dueDate),
        salesName:
          projectMap.get(invoice.projectId)?.client.assignedSales.fullName ??
          '-',
      }))
      .sort(
        (a, b) =>
          b.daysOverdue - a.daysOverdue ||
          b.invoice.remaining - a.invoice.remaining,
      )
      .slice(0, 6)
  }, [overdueInvoices, projects])

  const handleRefresh = () => {
    summaryQuery.refetch()
    invoicesQuery.refetch()
    expensesQuery.refetch()
    projectsQuery.refetch()
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ringkasan Keuangan
          </h1>
          <p className="text-sm text-slate-500">
            Gambaran kas masuk, kas keluar disetujui, dan piutang menunggak
            perusahaan.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isFetching}
          className="gap-2 border-slate-200 bg-white"
        >
          <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </header>

      {hasError ? (
        <Card className="border border-rose-200 bg-rose-50/60 shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-rose-700">
              Gagal memuat ringkasan keuangan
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

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Kas Masuk"
          value={formatCurrency(paymentsTotal)}
          hint={`${countPayments(invoices)} transaksi pembayaran`}
          icon={ArrowDownToLine}
          tone="emerald"
          isLoading={isLoading}
        />
        <KpiCard
          title="Kas Keluar Disetujui"
          value={formatCurrency(approvedExpensesTotal)}
          hint="Total klaim biaya yang disetujui Finance"
          icon={ArrowUpFromLine}
          tone="amber"
          isLoading={isLoading}
        />
        <KpiCard
          title="Arus Kas Bersih"
          value={formatCurrency(netCashFlow)}
          hint="Kas masuk dikurangi kas keluar disetujui"
          icon={Scale}
          tone={netCashFlow < 0 ? 'rose' : 'slate'}
          negative={netCashFlow < 0}
          isLoading={isLoading}
        />
        <KpiCard
          title="Piutang Menunggak"
          value={formatCurrency(overdueTotal)}
          hint={`${overdueInvoices.length} invoice melewati jatuh tempo`}
          icon={AlertTriangle}
          tone="rose"
          isLoading={isLoading}
        />
      </section>

      <CashFlowChart
        data={cashFlow}
        isLoading={isLoading}
        title="Kas Masuk vs Kas Keluar"
        description="Pembayaran invoice dan biaya disetujui dalam 6 bulan terakhir."
      />

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Aging Piutang
          </h2>
          <p className="text-xs text-slate-500">
            Sebaran sisa piutang berdasarkan umur keterlambatan.
          </p>
        </div>
        <AgingBuckets buckets={buckets} isLoading={isLoading} />
      </section>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Top Klien Menunggak
          </CardTitle>
          <CardDescription className="text-xs">
            Piutang yang sudah melewati jatuh tempo, diurutkan dari
            keterlambatan terlama.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col gap-2 p-4">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : topOverdue.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <CheckCircle2 className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada piutang menunggak
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Semua tagihan terbuka masih dalam masa tenggat.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Klien</TableHead>
                    <TableHead>Kode SPK</TableHead>
                    <TableHead>Umur Piutang</TableHead>
                    <TableHead className="text-right">
                      Nominal Tunggakan
                    </TableHead>
                    <TableHead>Sales PIC</TableHead>
                    <TableHead>Invoice</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topOverdue.map(({ invoice, daysOverdue, salesName }) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="text-sm font-medium text-slate-900">
                        {invoice.project.client.companyName}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-semibold text-sky-700">
                          {invoice.project.projectCode}
                        </span>
                        <p className="text-xs text-slate-500">
                          {invoice.project.title}
                        </p>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          {daysOverdue} hari
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold tabular-nums text-rose-600">
                        {formatCurrency(invoice.remaining)}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {salesName}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-mono text-xs font-semibold text-sky-700">
                            {invoice.invoiceNumber}
                          </span>
                          {invoice.termLabel ? (
                            <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                              {invoice.termLabel}
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
