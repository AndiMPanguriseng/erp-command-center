import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Wallet,
  X,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { InvoiceBillingDialog } from '@/components/finance/invoice-billing-dialog'
import { PaymentFormSheet } from '@/components/finance/payment-form-sheet'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProjects } from '@/hooks/use-approval-center'
import { useCreateInvoice, useInvoices } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { openAttachment } from '@/lib/attachments'
import {
  getDaysOverdue,
  getDaysUntilDue,
  getEffectiveInvoiceStatus,
  isInvoiceDueWithinWeek,
  sumOpenReceivables,
  sumPayments,
} from '@/lib/finance'
import { formatCurrency, formatDate } from '@/lib/format'
import { isStoragePath } from '@/lib/storage-path'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { InvoiceStatus } from '@/types/projects'

type StatusTab = 'ALL' | InvoiceStatus

const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: 'ALL', label: 'Semua' },
  { key: 'UNPAID', label: INVOICE_STATUS_LABELS.UNPAID },
  { key: 'PARTIAL', label: INVOICE_STATUS_LABELS.PARTIAL },
  { key: 'OVERDUE', label: INVOICE_STATUS_LABELS.OVERDUE },
  { key: 'PAID', label: INVOICE_STATUS_LABELS.PAID },
]

function defaultDueDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 14)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: invoices = [], isPending, isFetching, refetch } = useInvoices()
  const { data: projects = [] } = useProjects()
  const createInvoice = useCreateInvoice()

  const isDueWeekFilter = searchParams.get('due') === 'week'

  const clearDueWeekFilter = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('due')
    setSearchParams(next, { replace: true })
  }

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusTab>('ALL')
  const [createOpen, setCreateOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [printId, setPrintId] = useState<string | null>(null)

  const [projectId, setProjectId] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState(defaultDueDate)

  const keyword = search.trim().toLowerCase()

  const statusCounts = useMemo(() => {
    const counts: Record<StatusTab, number> = {
      ALL: invoices.length,
      UNPAID: 0,
      PARTIAL: 0,
      OVERDUE: 0,
      PAID: 0,
    }
    for (const invoice of invoices) {
      counts[getEffectiveInvoiceStatus(invoice)] += 1
    }
    return counts
  }, [invoices])

  const filtered = useMemo(
    () =>
      invoices.filter((invoice) => {
        if (isDueWeekFilter && !isInvoiceDueWithinWeek(invoice)) {
          return false
        }
        if (
          statusFilter !== 'ALL' &&
          getEffectiveInvoiceStatus(invoice) !== statusFilter
        ) {
          return false
        }
        if (!keyword) {
          return true
        }
        return (
          invoice.invoiceNumber.toLowerCase().includes(keyword) ||
          invoice.project.projectCode.toLowerCase().includes(keyword) ||
          invoice.project.title.toLowerCase().includes(keyword) ||
          invoice.project.client.companyName.toLowerCase().includes(keyword)
        )
      }),
    [invoices, isDueWeekFilter, statusFilter, keyword],
  )

  const detailInvoice =
    invoices.find((invoice) => invoice.id === detailId) ?? null
  const printInvoice = invoices.find((invoice) => invoice.id === printId) ?? null
  const openInvoices = invoices.filter(
    (invoice) => invoice.status !== 'PAID' && invoice.remaining > 0,
  )
  const selectableProjects = projects.filter(
    (project) => project.status !== 'CANCELLED',
  )
  const selectedProject =
    selectableProjects.find((project) => project.id === projectId) ?? null

  const totalInvoiced = invoices.reduce(
    (total, invoice) => total + invoice.amount,
    0,
  )
  const totalPaid = sumPayments(invoices)
  const totalRemaining = sumOpenReceivables(invoices)

  const projectInvoiced = useMemo(() => {
    const map = new Map<string, number>()
    for (const invoice of invoices) {
      map.set(invoice.projectId, (map.get(invoice.projectId) ?? 0) + invoice.amount)
    }
    return map
  }, [invoices])

  const resetForm = () => {
    setProjectId('')
    setAmount('')
    setDueDate(defaultDueDate())
  }

  const openCreateSheet = () => {
    resetForm()
    setCreateOpen(true)
  }

  const openPayment = (invoiceId?: string) => {
    setPaymentInvoiceId(invoiceId ?? null)
    setPaymentOpen(true)
  }

  const handleCreateInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const amountValue = Number(amount)
    if (
      !projectId ||
      !Number.isFinite(amountValue) ||
      amountValue <= 0 ||
      !dueDate
    ) {
      toast.error('Lengkapi proyek, nominal, dan tanggal jatuh tempo.')
      return
    }

    try {
      const created = await createInvoice.mutateAsync({
        projectId,
        amount: amountValue,
        dueDate,
      })
      toast.success(`Invoice ${created.invoiceNumber} berhasil diterbitkan`)
      setCreateOpen(false)
      resetForm()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal menerbitkan invoice'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat invoice...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar &amp; Buat Invoice
          </h1>
          <p className="text-sm text-slate-500">
            Terbitkan tagihan proyek, pantau pelunasan, dan cetak invoice A4.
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
            variant="outline"
            onClick={() => openPayment()}
            disabled={openInvoices.length === 0}
            className="gap-2 border-slate-200 bg-white"
          >
            <Wallet className="size-4" />
            Catat Pembayaran
          </Button>
          <Button
            type="button"
            onClick={openCreateSheet}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="size-4" />
            Buat Invoice
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Total Tagihan"
          value={formatCurrency(totalInvoiced)}
          hint={`${invoices.length} invoice diterbitkan`}
          icon={FileText}
          tone="indigo"
        />
        <KpiCard
          title="Sudah Dibayar"
          value={formatCurrency(totalPaid)}
          hint="Akumulasi pembayaran tercatat"
          icon={Wallet}
          tone="emerald"
        />
        <KpiCard
          title="Sisa Piutang"
          value={formatCurrency(totalRemaining)}
          hint={`${openInvoices.length} invoice belum lunas`}
          icon={Banknote}
          tone="amber"
        />
        <KpiCard
          title="Invoice Lunas"
          value={String(statusCounts.PAID)}
          hint="Tagihan dengan status lunas"
          icon={CheckCircle2}
          tone="slate"
        />
      </section>

      <Tabs
        value={statusFilter}
        onValueChange={(value) => setStatusFilter(value as StatusTab)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList variant="line">
            {STATUS_TABS.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                {item.label}
                <span className="ml-1 rounded-full bg-slate-100 px-1.5 text-[10px] font-bold text-slate-600">
                  {statusCounts[item.key]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari invoice, proyek, atau klien..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>
        </div>
      </Tabs>

      {isDueWeekFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs text-indigo-800">
          <span className="inline-flex items-center gap-2">
            <CalendarClock className="size-4 shrink-0 text-indigo-600" />
            <span>
              Menampilkan invoice yang{' '}
              <strong className="font-semibold">
                jatuh tempo ≤ 7 hari (minggu ini)
              </strong>
              . Klik <strong>Tagih</strong> untuk membuka invoice sisa pembayaran,
              simpan PDF, atau salin pesan penagihan.
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearDueWeekFilter}
            className="h-7 gap-1 border-indigo-200 bg-white text-xs text-indigo-700 hover:bg-indigo-100"
          >
            <X className="size-3.5" />
            Tampilkan semua
          </Button>
        </div>
      ) : null}

      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <FileText className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada invoice ditemukan
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                {keyword || statusFilter !== 'ALL'
                  ? 'Coba ubah filter status atau kata kunci pencarian.'
                  : 'Belum ada invoice yang diterbitkan untuk proyek.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice / Proyek</TableHead>
                    <TableHead>Klien</TableHead>
                    <TableHead>Jatuh Tempo</TableHead>
                    <TableHead className="text-right">Nominal</TableHead>
                    <TableHead className="text-right">Dibayar</TableHead>
                    <TableHead className="text-right">Sisa</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((invoice) => {
                    const effective = getEffectiveInvoiceStatus(invoice)
                    const isPaid = effective === 'PAID'
                    const daysOverdue = getDaysOverdue(invoice.dueDate)
                    const daysUntil = getDaysUntilDue(invoice.dueDate)

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <span className="font-mono text-xs font-semibold text-indigo-600">
                            {invoice.invoiceNumber}
                          </span>
                          <p className="text-xs text-slate-500">
                            {invoice.project.projectCode} — {invoice.project.title}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-slate-700">
                          {invoice.project.client.companyName}
                        </TableCell>
                        <TableCell>
                          <span className="block text-sm text-slate-700">
                            {formatDate(invoice.dueDate)}
                          </span>
                          {isPaid ? (
                            <span className="text-[11px] text-slate-400">
                              Lunas
                            </span>
                          ) : daysOverdue > 0 ? (
                            <span className="text-[11px] font-semibold text-rose-600">
                              Terlambat {daysOverdue} hari
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {daysUntil === 0
                                ? 'Jatuh tempo hari ini'
                                : `Dalam ${daysUntil} hari`}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm font-medium tabular-nums text-slate-900">
                          {formatCurrency(invoice.amount)}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums text-emerald-600">
                          {formatCurrency(invoice.totalPaid)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right text-sm font-semibold tabular-nums',
                            invoice.remaining > 0
                              ? 'text-rose-600'
                              : 'text-slate-400',
                          )}
                        >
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
                              onClick={() => setDetailId(invoice.id)}
                              className="h-7 px-2 text-xs"
                            >
                              Detail
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setPrintId(invoice.id)}
                              className={cn(
                                'h-7 gap-1 px-2 text-xs',
                                !isPaid
                                  ? 'border-indigo-200 bg-indigo-50/60 font-semibold text-indigo-700 hover:bg-indigo-100'
                                  : '',
                              )}
                            >
                              <FileText className="size-3.5" />
                              {isPaid ? 'Invoice' : 'Tagih'}
                            </Button>
                            {!isPaid ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => openPayment(invoice.id)}
                                className="h-7 bg-indigo-600 px-2 text-xs hover:bg-indigo-700"
                              >
                                Bayar
                              </Button>
                            ) : null}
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

      <Sheet
        open={Boolean(detailInvoice)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null)
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-lg">
          {detailInvoice ? (
            <>
              <SheetHeader>
                <div className="flex items-start justify-between gap-2 pr-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {detailInvoice.invoiceNumber}
                    </span>
                    <SheetTitle className="text-base font-semibold text-slate-900">
                      {detailInvoice.project.client.companyName}
                    </SheetTitle>
                    <SheetDescription className="text-xs">
                      {detailInvoice.project.projectCode} —{' '}
                      {detailInvoice.project.title}
                    </SheetDescription>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                      INVOICE_STATUS_BADGES[
                        getEffectiveInvoiceStatus(detailInvoice)
                      ],
                    )}
                  >
                    {
                      INVOICE_STATUS_LABELS[
                        getEffectiveInvoiceStatus(detailInvoice)
                      ]
                    }
                  </span>
                </div>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0">
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Jatuh Tempo
                    </p>
                    <p className="font-medium text-slate-700">
                      {formatDate(detailInvoice.dueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Tanggal Terbit
                    </p>
                    <p className="font-medium text-slate-700">
                      {formatDate(detailInvoice.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Status Proyek
                    </p>
                    <span
                      className={cn(
                        'mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        PROJECT_STATUS_BADGES[detailInvoice.project.status],
                      )}
                    >
                      {PROJECT_STATUS_LABELS[detailInvoice.project.status]}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Kontak Klien
                    </p>
                    <p className="font-medium text-slate-700">
                      {detailInvoice.project.client.contactPerson}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Tagihan</span>
                    <span className="font-medium tabular-nums text-slate-900">
                      {formatCurrency(detailInvoice.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sudah Dibayar</span>
                    <span className="font-medium tabular-nums text-emerald-600">
                      {formatCurrency(detailInvoice.totalPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-indigo-200 pt-1.5">
                    <span className="font-semibold text-slate-700">
                      Sisa Tagihan
                    </span>
                    <span className="text-base font-bold tabular-nums text-rose-600">
                      {formatCurrency(detailInvoice.remaining)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                    Riwayat Pembayaran
                  </p>
                  {detailInvoice.payments.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 py-6 text-center text-xs text-slate-400">
                      Belum ada pembayaran tercatat.
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {detailInvoice.payments.map((payment) => (
                        <li
                          key={payment.id}
                          className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                              {payment.method}
                            </p>
                            <p className="text-slate-500">
                              {formatDate(payment.paymentDate)} • Diverifikasi{' '}
                              {payment.verifiedBy.fullName}
                            </p>
                            {isStoragePath(payment.proofUrl) ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isStoragePath(payment.proofUrl)) {
                                    return
                                  }
                                  openAttachment(payment.proofUrl).catch(
                                    (error) =>
                                      toast.error(
                                        error instanceof Error
                                          ? error.message
                                          : 'Gagal membuka bukti transfer',
                                      ),
                                  )
                                }}
                                className="mt-1 inline-block font-semibold text-indigo-600 hover:underline"
                              >
                                Lihat bukti transfer
                              </button>
                            ) : null}
                          </div>
                          <span className="shrink-0 font-semibold tabular-nums text-emerald-600">
                            {formatCurrency(payment.amountPaid)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white p-4 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="gap-2 border-slate-200 sm:flex-1"
                  onClick={() => setPrintId(detailInvoice.id)}
                >
                  <FileText className="size-4" />
                  {getEffectiveInvoiceStatus(detailInvoice) === 'PAID'
                    ? 'Cetak Invoice'
                    : 'Tagih / Cetak Invoice'}
                </Button>
                <Button
                  type="button"
                  className="gap-2 bg-indigo-600 hover:bg-indigo-700 sm:flex-1"
                  disabled={
                    getEffectiveInvoiceStatus(detailInvoice) === 'PAID'
                  }
                  onClick={() => openPayment(detailInvoice.id)}
                >
                  <Wallet className="size-4" />
                  Catat Pembayaran
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Formulir Terbitkan Invoice</SheetTitle>
            <SheetDescription>
              Nomor invoice dibuat otomatis oleh sistem dengan format
              INV-YYYY-XXX.
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={handleCreateInvoice}
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
          >
            <div className="space-y-1">
              <Label>Proyek / SPK</Label>
              <Select
                value={projectId || null}
                onValueChange={(value) =>
                  setProjectId(typeof value === 'string' ? value : '')
                }
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Pilih proyek..." />
                </SelectTrigger>
                <SelectContent>
                  {selectableProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.projectCode} — {project.client.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedProject ? (
              <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-500">
                <div className="flex justify-between">
                  <span>Nilai kontrak</span>
                  <span className="font-medium text-slate-700">
                    {formatCurrency(selectedProject.contractValue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sudah ditagih</span>
                  <span className="font-medium text-slate-700">
                    {formatCurrency(projectInvoiced.get(selectedProject.id) ?? 0)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between border-t border-slate-200 pt-1">
                  <span>Sisa dapat ditagih</span>
                  <span className="font-semibold text-indigo-700">
                    {formatCurrency(
                      Math.max(
                        selectedProject.contractValue -
                          (projectInvoiced.get(selectedProject.id) ?? 0),
                        0,
                      ),
                    )}
                  </span>
                </div>
              </div>
            ) : null}

            <div className="space-y-1">
              <Label>Nominal Tagihan (Rp)</Label>
              <Input
                type="number"
                min="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0"
                className="bg-white"
              />
            </div>

            <div className="space-y-1">
              <Label>Jatuh Tempo</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="bg-white"
              />
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={createInvoice.isPending}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  !projectId ||
                  !amount ||
                  Number(amount) <= 0 ||
                  !dueDate ||
                  createInvoice.isPending
                }
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                {createInvoice.isPending
                  ? 'Menerbitkan...'
                  : 'Terbitkan Invoice'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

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
