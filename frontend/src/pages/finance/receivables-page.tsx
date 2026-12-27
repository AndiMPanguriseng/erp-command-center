import {
  Banknote,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Wallet,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AgingBuckets } from '@/components/finance/aging-buckets'
import { InvoiceBillingDialog } from '@/components/finance/invoice-billing-dialog'
import { PaymentFormSheet } from '@/components/finance/payment-form-sheet'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useInvoices } from '@/hooks/use-finance'
import {
  getAgingBucketKey,
  getDaysOverdue,
  getDaysUntilDue,
  getEffectiveInvoiceStatus,
  summarizeReceivables,
  sumOpenReceivables,
  type AgingBucketKey,
} from '@/lib/finance'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'

export function ReceivablesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: invoices = [], isPending, isFetching, refetch } = useInvoices()
  const [search, setSearch] = useState('')
  const [bucketFilter, setBucketFilter] = useState<AgingBucketKey | null>(null)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string | null>(null)
  const [printId, setPrintId] = useState<string | null>(null)

  const isOverdueFilter = searchParams.get('filter') === 'overdue'

  const clearOverdueFilter = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('filter')
    setSearchParams(next, { replace: true })
  }

  const handleSelectBucket = (key: AgingBucketKey | null) => {
    setBucketFilter(key)
    if (key === 'CURRENT' && isOverdueFilter) {
      clearOverdueFilter()
    }
  }

  const buckets = useMemo(() => summarizeReceivables(invoices), [invoices])

  const rows = useMemo(
    () =>
      invoices
        .filter((invoice) => invoice.status !== 'PAID' && invoice.remaining > 0)
        .map((invoice) => {
          const daysOverdue = getDaysOverdue(invoice.dueDate)
          return {
            invoice,
            daysOverdue,
            daysUntil: getDaysUntilDue(invoice.dueDate),
            bucketKey: getAgingBucketKey(daysOverdue),
          }
        })
        .sort(
          (a, b) =>
            b.daysOverdue - a.daysOverdue ||
            b.invoice.remaining - a.invoice.remaining,
        ),
    [invoices],
  )

  const keyword = search.trim().toLowerCase()
  const filteredRows = rows.filter((row) => {
    if (isOverdueFilter && row.daysOverdue <= 0) {
      return false
    }
    if (bucketFilter && row.bucketKey !== bucketFilter) {
      return false
    }
    if (!keyword) {
      return true
    }
    return (
      row.invoice.project.client.companyName.toLowerCase().includes(keyword) ||
      row.invoice.invoiceNumber.toLowerCase().includes(keyword) ||
      (row.invoice.termLabel ?? '').toLowerCase().includes(keyword) ||
      row.invoice.project.projectCode.toLowerCase().includes(keyword) ||
      row.invoice.project.title.toLowerCase().includes(keyword)
    )
  })

  const totalOpen = sumOpenReceivables(invoices)
  const printInvoice = invoices.find((invoice) => invoice.id === printId) ?? null

  const openPayment = (invoiceId?: string) => {
    setPaymentInvoiceId(invoiceId ?? null)
    setPaymentOpen(true)
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat piutang...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Piutang &amp; Aging Analysis
          </h1>
          <p className="text-sm text-slate-500">
            Pantau tagihan belum lunas, keterlambatan, dan sisa piutang klien.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <Button
            type="button"
            onClick={() => openPayment()}
            disabled={rows.length === 0}
            className="gap-2 bg-sky-700 hover:bg-sky-800"
          >
            <Wallet className="size-4" />
            Catat Pembayaran
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-slate-900">
            Aging Piutang (0–30, 31–60, &gt;60 Hari)
          </h2>
          <p className="text-xs text-slate-500">
            Total piutang terbuka{' '}
            <span className="font-semibold text-slate-900">
              {formatCurrency(totalOpen)}
            </span>{' '}
            dari {rows.length} invoice. Klik kartu untuk memfilter daftar.
          </p>
        </div>
        <AgingBuckets
          buckets={buckets}
          selectedKey={bucketFilter}
          onSelect={handleSelectBucket}
        />
      </section>

      {isOverdueFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs text-rose-700">
          <span>
            Menampilkan khusus{' '}
            <strong className="font-semibold">
              invoice jatuh tempo (terlambat)
            </strong>{' '}
            siap ditagih. Klik tombol <strong>Tagih</strong> untuk membuka
            pratinjau invoice, simpan PDF, atau salin pesan penagihan.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearOverdueFilter}
            className="h-7 gap-1 border-rose-200 bg-white text-xs text-rose-700 hover:bg-rose-100"
          >
            <X className="size-3.5" />
            Tampilkan semua
          </Button>
        </div>
      ) : null}

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-base font-semibold text-slate-900">
              Daftar Piutang Terbuka
            </CardTitle>
            <CardDescription className="text-xs">
              Diurutkan dari keterlambatan terlama.
              {bucketFilter ? (
                <button
                  type="button"
                  onClick={() => setBucketFilter(null)}
                  className="ml-2 font-semibold text-sky-700 hover:underline"
                >
                  Reset filter aging
                </button>
              ) : null}
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari klien, invoice, termin, atau proyek..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                <CheckCircle2 className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Semua tagihan sudah lunas
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Tidak ada piutang terbuka yang perlu ditagih saat ini.
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <Banknote className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada piutang sesuai filter
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Coba ubah filter aging atau kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Klien</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Jatuh Tempo</TableHead>
                    <TableHead>Keterlambatan</TableHead>
                    <TableHead className="text-right">Sisa Piutang</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row) => {
                    const { invoice, daysOverdue, daysUntil } = row
                    const effective = getEffectiveInvoiceStatus(invoice)

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell className="text-sm font-medium text-slate-900">
                          {invoice.project.client.companyName}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold text-sky-700">
                              {invoice.invoiceNumber}
                            </span>
                            {invoice.termLabel ? (
                              <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                                {invoice.termLabel}
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-500">
                            {invoice.project.projectCode} —{' '}
                            {invoice.project.title}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-slate-700">
                          {formatDate(invoice.dueDate)}
                        </TableCell>
                        <TableCell>
                          {daysOverdue > 0 ? (
                            <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                              {daysOverdue} hari
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
                              {daysUntil === 0
                                ? 'Jatuh tempo hari ini'
                                : `${daysUntil} hari lagi`}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm font-semibold tabular-nums text-rose-600">
                          {formatCurrency(invoice.remaining)}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
                              INVOICE_STATUS_BADGES[effective],
                            )}
                          >
                            {INVOICE_STATUS_LABELS[effective]}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setPrintId(invoice.id)}
                              className="h-7 gap-1 border-sky-200 bg-sky-50/70 px-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                            >
                              <FileText className="size-3.5" />
                              Tagih
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => openPayment(invoice.id)}
                              className="h-7 bg-sky-700 px-2 text-xs hover:bg-sky-800"
                            >
                              Bayar
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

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

      <InvoiceBillingDialog
        invoice={printInvoice}
        onOpenChange={(open) => {
          if (!open) {
            setPrintId(null)
          }
        }}
      />
    </div>
  )
}
