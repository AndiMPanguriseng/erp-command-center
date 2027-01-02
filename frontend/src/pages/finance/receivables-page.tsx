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
      row.invoice.project.client.contactPerson
        .toLowerCase()
        .includes(keyword) ||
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
        <Loader2 className="size-8 animate-spin text-brand-cyan" />
        <p className="mt-2 text-sm font-medium text-ink-muted">
          Memuat piutang...
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              Monitoring Piutang (Accounts Receivable)
            </h1>
            <span className="rounded-full border border-emerald-200 bg-emerald-100/90 px-3 py-0.5 text-[11px] font-bold text-emerald-900">
              FINANCE
            </span>
          </div>
          <p className="text-xs font-medium text-ink-muted sm:text-sm">
            Total piutang terbuka{' '}
            <span className="font-mono font-bold text-ink-primary tabular-nums">
              {formatCurrency(totalOpen)}
            </span>{' '}
            dari {rows.length} invoice. Klik kartu aging untuk memfilter daftar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
          <Button
            type="button"
            onClick={() => openPayment()}
            disabled={rows.length === 0}
            className="gap-2"
          >
            <Wallet className="size-4" />
            Catat Pembayaran
          </Button>
        </div>
      </header>

      {/* 4 Aging Bucket Frosted Cards */}
      <section aria-label="Aging Piutang">
        <AgingBuckets
          buckets={buckets}
          selectedKey={bucketFilter}
          onSelect={handleSelectBucket}
        />
      </section>

      {isOverdueFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200/90 bg-rose-50/85 px-4 py-3 text-xs text-rose-800">
          <span>
            Menampilkan khusus{' '}
            <strong className="font-bold">
              invoice jatuh tempo (terlambat)
            </strong>{' '}
            siap ditagih. Klik tombol <strong>Tagih</strong> untuk membuka
            pratinjau invoice A4 atau salin pesan penagihan.
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={clearOverdueFilter}
            className="h-7 gap-1 border-rose-200 bg-white px-3 text-xs font-bold text-rose-800 hover:bg-rose-100"
          >
            <X className="size-3.5" />
            Tampilkan semua
          </Button>
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-base font-bold text-ink-primary">
              Daftar Piutang Terbuka
            </CardTitle>
            <CardDescription className="text-xs text-ink-muted">
              Diurutkan dari keterlambatan terlama.
              {bucketFilter ? (
                <button
                  type="button"
                  onClick={() => setBucketFilter(null)}
                  className="ml-2 font-bold text-brand-cyan hover:underline"
                >
                  Reset filter aging
                </button>
              ) : null}
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari klien, PIC, invoice, termin, atau SPK..."
              className="h-9 rounded-full bg-white/85 pl-9 text-xs"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100/80 text-sem-success">
                <CheckCircle2 className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Semua tagihan sudah lunas
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                Tidak ada piutang terbuka yang perlu ditagih saat ini.
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-100/80 text-sem-warning">
                <Banknote className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Tidak ada piutang sesuai filter
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                Coba ubah filter aging atau kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="px-2 pb-3 sm:px-3">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>No. Invoice</TableHead>
                    <TableHead>Klien &amp; PIC Kontak</TableHead>
                    <TableHead>Termin</TableHead>
                    <TableHead>Jatuh Tempo</TableHead>
                    <TableHead className="text-right">Sisa Piutang</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs">
                  {filteredRows.map((row) => {
                    const { invoice, daysOverdue, daysUntil } = row
                    const effective = getEffectiveInvoiceStatus(invoice)
                    const client = invoice.project.client

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <span className="font-mono font-bold text-brand-cyan">
                            {invoice.invoiceNumber}
                          </span>
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            <span className="font-mono font-semibold">
                              {invoice.project.projectCode}
                            </span>{' '}
                            • {invoice.project.title}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <p className="font-bold text-ink-primary">
                            {client.companyName}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {client.contactPerson}
                            {client.phone ? ` • ${client.phone}` : ''}
                          </p>
                        </TableCell>
                        <TableCell className="text-ink-secondary">
                          {invoice.termLabel ? (
                            <span className="inline-flex rounded-full border border-sky-200/80 bg-sky-50/90 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
                              {invoice.termLabel}
                            </span>
                          ) : (
                            <span className="text-ink-muted">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="block font-mono text-xs font-semibold text-ink-primary">
                            {formatDate(invoice.dueDate)}
                          </span>
                          {daysOverdue > 0 ? (
                            <span
                              className={cn(
                                'mt-0.5 inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums',
                                daysOverdue > 30
                                  ? 'bg-rose-100 text-rose-900'
                                  : 'bg-amber-100 text-amber-900',
                              )}
                            >
                              Terlambat {daysOverdue} hr
                            </span>
                          ) : (
                            <span className="mt-0.5 inline-block text-[11px] text-ink-muted">
                              {daysUntil === 0
                                ? 'Jatuh tempo hari ini'
                                : `${daysUntil} hari lagi`}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-bold text-sem-danger tabular-nums">
                          {formatCurrency(invoice.remaining)}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                              INVOICE_STATUS_BADGES[effective],
                            )}
                          >
                            {INVOICE_STATUS_LABELS[effective]}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="secondary"
                              size="xs"
                              onClick={() => setPrintId(invoice.id)}
                              className="h-7 px-3 text-xs font-bold"
                            >
                              <FileText className="size-3.5" />
                              Tagih
                            </Button>
                            <Button
                              type="button"
                              size="xs"
                              onClick={() => openPayment(invoice.id)}
                              className="h-7 px-3 text-xs font-bold"
                            >
                              Catat Bayar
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
