import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  PieChart as PieChartIcon,
  RefreshCw,
  Scale,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { AgingBuckets } from '@/components/finance/aging-buckets'
import { CashFlowChart } from '@/components/finance/cash-flow-chart'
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
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import {
  getExpenseCategoryLabel,
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { InvoiceStatus } from '@/types/projects'

const EXPENSE_DONUT_COLORS = [
  '#0369A1',
  '#047857',
  '#D97706',
  '#1D4ED8',
  '#0EA5E9',
  '#64748B',
]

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
  const approvedExpenses = useMemo(
    () => expenses.filter((expense) => expense.status === 'APPROVED'),
    [expenses],
  )
  const approvedExpensesTotal = sumExpensesByStatus(expenses, 'APPROVED')
  const netCashFlow = paymentsTotal - approvedExpensesTotal

  const netMarginPercent =
    paymentsTotal > 0 ? (netCashFlow / paymentsTotal) * 100 : 0
  const formattedNetMargin = netMarginPercent.toLocaleString('id-ID', {
    maximumFractionDigits: 1,
  })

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

  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>()
    for (const expense of approvedExpenses) {
      const key = expense.category || 'OTHER'
      map.set(key, (map.get(key) ?? 0) + expense.amount)
    }
    const entries = Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        label: getExpenseCategoryLabel(category),
        amount,
        percent:
          approvedExpensesTotal > 0
            ? Math.round((amount / approvedExpensesTotal) * 100)
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount)

    return entries.map((entry, index) => ({
      ...entry,
      color: EXPENSE_DONUT_COLORS[index % EXPENSE_DONUT_COLORS.length],
    }))
  }, [approvedExpenses, approvedExpensesTotal])

  const projectMarginRows = useMemo(() => {
    const expenseByProject = new Map<string, number>()
    for (const expense of approvedExpenses) {
      expenseByProject.set(
        expense.projectId,
        (expenseByProject.get(expense.projectId) ?? 0) + expense.amount,
      )
    }

    const invoicesByProject = new Map<
      string,
      { totalAmount: number; totalPaid: number; hasOverdue: boolean }
    >()
    for (const invoice of invoices) {
      const current = invoicesByProject.get(invoice.projectId) ?? {
        totalAmount: 0,
        totalPaid: 0,
        hasOverdue: false,
      }
      current.totalAmount += invoice.amount
      current.totalPaid += invoice.totalPaid
      if (
        invoice.status !== 'PAID' &&
        invoice.remaining > 0 &&
        getDaysOverdue(invoice.dueDate) > 0
      ) {
        current.hasOverdue = true
      }
      invoicesByProject.set(invoice.projectId, current)
    }

    return projects
      .filter((project) => project.status !== 'CANCELLED')
      .map((project) => {
        const realCost = expenseByProject.get(project.id) ?? 0
        const realProfit = project.contractValue - realCost
        const margin =
          project.contractValue > 0
            ? (realProfit / project.contractValue) * 100
            : 0
        const inv = invoicesByProject.get(project.id)
        let paymentStatus: InvoiceStatus = 'UNPAID'
        if (inv && inv.totalAmount > 0) {
          if (inv.totalPaid >= inv.totalAmount) {
            paymentStatus = 'PAID'
          } else if (inv.hasOverdue) {
            paymentStatus = 'OVERDUE'
          } else if (inv.totalPaid > 0) {
            paymentStatus = 'PARTIAL'
          }
        }
        return {
          project,
          realCost,
          realProfit,
          margin,
          paymentStatus,
        }
      })
      .sort((a, b) => b.project.contractValue - a.project.contractValue)
      .slice(0, 8)
  }, [projects, approvedExpenses, invoices])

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
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-secondary">
          Gambaran kas masuk, biaya lapangan disetujui, komposisi biaya MEP/HVAC,
          dan piutang menunggak perusahaan.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isFetching}
          className="bento-glass h-9 gap-2 rounded-full px-4 text-xs font-bold"
        >
          <RefreshCw className={cn('size-3.5', isFetching && 'animate-spin')} />
          Segarkan
        </Button>
      </div>

      {hasError ? (
        <Card className="border-rose-200 bg-rose-50/80">
          <CardHeader>
            <CardTitle className="text-sem-danger">
              Gagal memuat ringkasan keuangan
            </CardTitle>
            <CardDescription className="text-rose-700">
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

      {/* 4 Bento KPI Glass Cards */}
      <section
        aria-label="Ringkasan Metrik Keuangan"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <KpiCard
          title="Total Kas Masuk"
          value={formatCurrency(paymentsTotal)}
          badge={`${countPayments(invoices)} pembayaran masuk`}
          badgeTone="emerald"
          valueTone="success"
          icon={ArrowDownToLine}
          tone="emerald"
          isLoading={isLoading}
        />
        <KpiCard
          title="Total Biaya Lapangan Disetujui"
          value={formatCurrency(approvedExpensesTotal)}
          badge={`${approvedExpenses.length} klaim terverifikasi`}
          badgeTone="amber"
          icon={ArrowUpFromLine}
          tone="amber"
          isLoading={isLoading}
        />
        <KpiCard
          title="Arus Kas Bersih"
          value={formatCurrency(netCashFlow)}
          badge={`Margin ${formattedNetMargin}%`}
          badgeTone={netCashFlow < 0 ? 'rose' : 'sky'}
          valueTone={netCashFlow < 0 ? 'danger' : 'cyan'}
          icon={Scale}
          tone={netCashFlow < 0 ? 'rose' : 'sky'}
          negative={netCashFlow < 0}
          isLoading={isLoading}
        />
        <KpiCard
          title="Piutang Menunggak"
          value={formatCurrency(overdueTotal)}
          badge={`${overdueInvoices.length} invoice jatuh tempo`}
          badgeTone={overdueInvoices.length > 0 ? 'rose' : 'emerald'}
          valueTone={overdueTotal > 0 ? 'danger' : 'default'}
          icon={AlertTriangle}
          tone="rose"
          isLoading={isLoading}
        />
      </section>

      {/* 2-Column Bento Analytics (7 / 5) */}
      <section
        aria-label="Tren Arus Kas dan Komposisi Biaya"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <CashFlowChart
            data={cashFlow}
            isLoading={isLoading}
            title="Tren Kas Masuk vs Biaya Operasional"
            description="Pembayaran invoice masuk dan biaya lapangan disetujui dalam 6 bulan terakhir."
          />
        </div>

        <Card className="flex flex-col justify-between lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="size-4 text-brand-cyan" />
              Komposisi Biaya MEP/HVAC
            </CardTitle>
            <CardDescription className="text-ink-muted">
              Sebaran biaya lapangan disetujui berdasarkan kategori pengeluaran.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-center">
            {isLoading ? (
              <div className="h-[220px] w-full animate-pulse rounded-2xl bg-slate-200/70" />
            ) : expenseBreakdown.length === 0 ? (
              <div className="flex h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/50 text-xs font-medium text-ink-muted">
                Belum ada biaya disetujui untuk dianalisis.
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="relative h-40 w-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseBreakdown}
                        dataKey="amount"
                        nameKey="label"
                        innerRadius={46}
                        outerRadius={70}
                        paddingAngle={2}
                        strokeWidth={2}
                      >
                        {expenseBreakdown.map((entry) => (
                          <Cell key={entry.category} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value))}
                        contentStyle={{
                          borderRadius: 16,
                          border: '1px solid rgba(255, 255, 255, 0.92)',
                          backgroundColor: 'rgba(255, 255, 255, 0.95)',
                          fontSize: 12,
                          fontFamily: 'JetBrains Mono, monospace',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-xs font-bold text-ink-primary tabular-nums">
                      {formatCompactCurrency(approvedExpensesTotal)}
                    </span>
                    <span className="text-[10px] font-semibold text-ink-muted">
                      Total Biaya
                    </span>
                  </div>
                </div>

                <ul className="flex w-full flex-col gap-2.5 text-xs">
                  {expenseBreakdown.map((entry) => (
                    <li
                      key={entry.category}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex min-w-0 items-center gap-2 font-semibold text-ink-primary">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="truncate">{entry.label}</span>
                      </span>
                      <span className="shrink-0 font-mono font-bold text-ink-primary tabular-nums">
                        {entry.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Aging Piutang */}
      <section className="flex flex-col gap-3" aria-label="Aging Piutang">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-bold text-ink-primary">
            Aging Piutang
          </h2>
          <p className="text-xs text-ink-muted">
            Sebaran sisa piutang berdasarkan umur keterlambatan pembayaran.
          </p>
        </div>
        <AgingBuckets buckets={buckets} isLoading={isLoading} />
      </section>

      {/* Performa Margin per Proyek */}
      <Card>
        <CardHeader>
          <CardTitle>Performa Margin per Proyek</CardTitle>
          <CardDescription className="text-ink-muted">
            Perbandingan nilai kontrak terhadap realisasi biaya lapangan
            disetujui pada proyek aktif &amp; selesai.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col gap-2 p-5">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-2xl bg-slate-200/70"
                />
              ))}
            </div>
          ) : projectMarginRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center text-xs text-ink-muted">
              Belum ada proyek untuk ditampilkan.
            </div>
          ) : (
            <div className="overflow-x-auto px-5 pb-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Proyek</TableHead>
                    <TableHead className="text-right">Nilai Kontrak</TableHead>
                    <TableHead className="text-right">Biaya Riil</TableHead>
                    <TableHead className="text-right">Margin %</TableHead>
                    <TableHead className="text-right">
                      Status Pembayaran
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projectMarginRows.map(
                    ({ project, realCost, margin, paymentStatus }) => (
                      <TableRow key={project.id}>
                        <TableCell className="whitespace-normal">
                          <Link
                            to={`/projects/${project.id}`}
                            className="group inline-flex flex-col"
                          >
                            <span className="text-xs font-bold text-ink-primary group-hover:text-brand-cyan">
                              <span className="font-mono text-brand-cyan">
                                {project.projectCode}
                              </span>{' '}
                              • {project.client.companyName}
                            </span>
                            <span className="text-[11px] text-ink-muted">
                              {project.title}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold text-ink-primary tabular-nums">
                          {formatCurrency(project.contractValue)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-ink-secondary tabular-nums">
                          {formatCurrency(realCost)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-mono text-xs font-bold tabular-nums',
                            margin < 0 ? 'text-sem-danger' : 'text-sem-success',
                          )}
                        >
                          {margin.toLocaleString('id-ID', {
                            maximumFractionDigits: 1,
                          })}
                          %
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                              INVOICE_STATUS_BADGES[paymentStatus],
                            )}
                          >
                            {INVOICE_STATUS_LABELS[paymentStatus]}
                          </span>
                        </TableCell>
                      </TableRow>
                    ),
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Klien Menunggak */}
      <Card>
        <CardHeader>
          <CardTitle>Top Klien Menunggak</CardTitle>
          <CardDescription className="text-ink-muted">
            Piutang yang sudah melewati jatuh tempo, diurutkan dari
            keterlambatan terlama.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col gap-2 p-5">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-12 w-full animate-pulse rounded-2xl bg-slate-200/70"
                />
              ))}
            </div>
          ) : topOverdue.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-100/90 text-sem-success">
                <CheckCircle2 className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Tidak ada piutang menunggak
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                Semua tagihan terbuka masih dalam masa tenggat.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto px-5 pb-4">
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
                      <TableCell className="text-xs font-bold text-ink-primary">
                        {invoice.project.client.companyName}
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <Link
                          to={`/projects/${invoice.projectId}`}
                          className="group inline-flex flex-col"
                        >
                          <span className="font-mono text-xs font-bold text-brand-cyan group-hover:underline">
                            {invoice.project.projectCode}
                          </span>
                          <span className="text-[11px] text-ink-muted">
                            {invoice.project.title}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex rounded-full border border-rose-200 bg-rose-100/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-800 tabular-nums">
                          {daysOverdue} hari
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-sem-danger tabular-nums">
                        {formatCurrency(invoice.remaining)}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-ink-secondary">
                        {salesName}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-mono text-xs font-bold text-brand-cyan">
                            {invoice.invoiceNumber}
                          </span>
                          {invoice.termLabel ? (
                            <span className="inline-flex rounded-full border border-sky-200 bg-sky-100/90 px-2 py-0.5 text-[10px] font-bold text-sky-900">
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
