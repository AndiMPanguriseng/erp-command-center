import {
  CalendarClock,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { InvoiceBillingDialog } from '@/components/finance/invoice-billing-dialog'
import { PaymentFormSheet } from '@/components/finance/payment-form-sheet'
import { CurrencyInput } from '@/components/forms/currency-input'
import { DatePresetInput } from '@/components/forms/date-preset-input'
import { FieldError } from '@/components/forms/field-error'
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
import { INVOICE_TERM_PRESETS } from '@/lib/mep-presets'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { cn } from '@/lib/utils'
import type { InvoiceStatus } from '@/types/projects'

type StatusTab = 'ALL' | InvoiceStatus
type TermPresetKey = (typeof INVOICE_TERM_PRESETS)[number]['key']
type TaxRateMode = 'AUTO' | '0' | '11'

interface InvoiceFormErrors {
  projectId?: string
  termLabel?: string
  amount?: string
  dueDate?: string
}

const STATUS_TABS: { key: StatusTab; label: string }[] = [
  { key: 'ALL', label: 'Semua' },
  { key: 'UNPAID', label: INVOICE_STATUS_LABELS.UNPAID },
  { key: 'PARTIAL', label: INVOICE_STATUS_LABELS.PARTIAL },
  { key: 'OVERDUE', label: INVOICE_STATUS_LABELS.OVERDUE },
  { key: 'PAID', label: INVOICE_STATUS_LABELS.PAID },
]

const INVOICE_DUE_PRESETS = [
  { label: '+7 hr', daysFromToday: 7 },
  { label: '+14 hr', daysFromToday: 14 },
  { label: '+30 hr', daysFromToday: 30 },
  { label: '+45 hr', daysFromToday: 45 },
]

const TAX_RATE_ITEMS: Record<TaxRateMode, string> = {
  AUTO: 'Otomatis (Ikuti Quotation / Kontrak)',
  '11': 'PPN 11% (Inklusif)',
  '0': 'Tanpa PPN (0%)',
}

function defaultDueDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 14)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function InvoicesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: invoices = [], isPending, isFetching, refetch } = useInvoices()
  const projectsQuery = useProjects()
  const projects = projectsQuery.data ?? []
  const createInvoice = useCreateInvoice()

  const isDueWeekFilter = searchParams.get('due') === 'week'
  const queryProjectId = searchParams.get('projectId')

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
  const [activePreset, setActivePreset] = useState<TermPresetKey | null>(null)
  const [termLabel, setTermLabel] = useState('')
  const [taxRateMode, setTaxRateMode] = useState<TaxRateMode>('AUTO')
  const [amount, setAmount] = useState<number | null>(null)
  const [dueDate, setDueDate] = useState(defaultDueDate)
  const [formErrors, setFormErrors] = useState<InvoiceFormErrors>({})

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
          (invoice.termLabel ?? '').toLowerCase().includes(keyword) ||
          invoice.project.projectCode.toLowerCase().includes(keyword) ||
          invoice.project.title.toLowerCase().includes(keyword) ||
          invoice.project.client.companyName.toLowerCase().includes(keyword)
        )
      }),
    [invoices, isDueWeekFilter, statusFilter, keyword],
  )

  const detailInvoice =
    invoices.find((invoice) => invoice.id === detailId) ?? null
  const printInvoice =
    invoices.find((invoice) => invoice.id === printId) ?? null
  const openInvoices = invoices.filter(
    (invoice) => invoice.status !== 'PAID' && invoice.remaining > 0,
  )
  const selectableProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.status !== 'CANCELLED' &&
          project.status !== 'PENDING_APPROVAL',
      ),
    [projects],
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
      map.set(
        invoice.projectId,
        (map.get(invoice.projectId) ?? 0) + invoice.amount,
      )
    }
    return map
  }, [invoices])

  const selectedAlreadyInvoiced = selectedProject
    ? (projectInvoiced.get(selectedProject.id) ?? 0)
    : 0
  const selectedRemainingQuota = selectedProject
    ? Math.max(selectedProject.contractValue - selectedAlreadyInvoiced, 0)
    : 0
  const exceedsContractQuota =
    selectedProject !== null &&
    amount !== null &&
    amount > selectedRemainingQuota

  const resetForm = () => {
    setProjectId('')
    setActivePreset(null)
    setTermLabel('')
    setTaxRateMode('AUTO')
    setAmount(null)
    setDueDate(defaultDueDate())
    setFormErrors({})
  }

  useEffect(() => {
    if (!queryProjectId || projectsQuery.isLoading) {
      return
    }

    const matched = selectableProjects.find(
      (project) => project.id === queryProjectId,
    )
    if (matched) {
      const invoiced = projectInvoiced.get(matched.id) ?? 0
      const remaining = Math.max(matched.contractValue - invoiced, 0)
      setProjectId(matched.id)
      setDueDate(defaultDueDate())
      setTaxRateMode('AUTO')
      setFormErrors({})
      if (remaining > 0) {
        setActivePreset('PELUNASAN')
        setTermLabel('Pelunasan Sisa')
        setAmount(remaining)
      } else {
        setActivePreset(null)
        setTermLabel('')
        setAmount(null)
      }
      setCreateOpen(true)
    }

    const next = new URLSearchParams(searchParams)
    next.delete('projectId')
    setSearchParams(next, { replace: true })
  }, [
    queryProjectId,
    projectsQuery.isLoading,
    selectableProjects,
    projectInvoiced,
    searchParams,
    setSearchParams,
  ])

  const openCreateSheet = () => {
    resetForm()
    setCreateOpen(true)
  }

  const openPayment = (invoiceId?: string) => {
    setPaymentInvoiceId(invoiceId ?? null)
    setPaymentOpen(true)
  }

  const handleSelectProject = (nextProjectId: string) => {
    setProjectId(nextProjectId)
    setActivePreset(null)
    setTermLabel('')
    setAmount(null)
    setFormErrors((prev) => ({ ...prev, projectId: undefined, amount: undefined }))
  }

  const handleSelectPreset = (presetKey: TermPresetKey) => {
    if (!selectedProject) {
      setFormErrors((prev) => ({
        ...prev,
        projectId: 'Pilih proyek terlebih dahulu sebelum memilih termin.',
      }))
      return
    }
    const preset = INVOICE_TERM_PRESETS.find((item) => item.key === presetKey)
    if (!preset) {
      return
    }

    setActivePreset(preset.key)
    setFormErrors((prev) => ({ ...prev, amount: undefined, termLabel: undefined }))

    if (preset.ratio === null) {
      if (
        INVOICE_TERM_PRESETS.some(
          (item) => item.ratio !== null && item.label === termLabel,
        )
      ) {
        setTermLabel('')
      }
      return
    }

    const computedAmount =
      preset.key === 'PELUNASAN'
        ? selectedRemainingQuota
        : Math.min(
            Math.round(selectedProject.contractValue * preset.ratio),
            selectedRemainingQuota,
          )

    setTermLabel(preset.label)
    setAmount(computedAmount > 0 ? computedAmount : null)
  }

  const handleCreateInvoice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: InvoiceFormErrors = {}
    if (!projectId || !selectedProject) {
      nextErrors.projectId = 'Proyek / SPK wajib dipilih.'
    }
    if (termLabel.trim().length > 100) {
      nextErrors.termLabel = 'Label termin maksimal 100 karakter.'
    }
    if (amount === null || !Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = 'Nominal tagihan harus lebih dari Rp 0.'
    } else if (selectedProject && amount > selectedRemainingQuota) {
      nextErrors.amount = `Nominal melebihi sisa kuota kontrak (${formatCurrency(selectedRemainingQuota)}).`
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Tanggal jatuh tempo wajib diisi.'
    }

    if (
      Object.keys(nextErrors).length > 0 ||
      amount === null ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setFormErrors(nextErrors)
      return
    }

    setFormErrors({})

    try {
      const created = await createInvoice.mutateAsync({
        projectId,
        termLabel: termLabel.trim() || undefined,
        taxRate: taxRateMode === 'AUTO' ? undefined : Number(taxRateMode),
        amount,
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
        <Loader2 className="size-8 animate-spin text-brand-cyan" />
        <p className="mt-2 text-sm font-medium text-ink-muted">
          Memuat invoice...
        </p>
      </div>
    )
  }

  const detailTaxRate = detailInvoice?.taxRate ?? 0
  const detailHasTax = detailTaxRate > 0
  const detailSubtotal = detailInvoice
    ? (detailInvoice.subtotal ??
      (detailHasTax
        ? Math.round(
            (detailInvoice.amount / (1 + detailTaxRate / 100)) * 100,
          ) / 100
        : detailInvoice.amount))
    : 0
  const detailTaxAmount = detailInvoice
    ? (detailInvoice.taxAmount ??
      Math.max(detailInvoice.amount - detailSubtotal, 0))
    : 0

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Invoice &amp; Pembayaran
          </h1>
          <p className="text-xs font-medium text-ink-muted sm:text-sm">
            Terbitkan tagihan termin proyek, verifikasi pembayaran masuk, dan
            cetak invoice A4.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            variant="outline"
            onClick={() => openPayment()}
            disabled={openInvoices.length === 0}
            className="gap-2"
          >
            <Wallet className="size-4" />
            Catat Pembayaran
          </Button>
          <Button
            type="button"
            onClick={openCreateSheet}
            className="gap-1.5 px-5 text-xs font-bold"
          >
            <Plus className="size-4" />
            Buat Invoice Baru
          </Button>
        </div>
      </header>

      {/* 4 Bento Glass KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Total Tagihan
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-sky-900">
              {invoices.length} INV
            </span>
          </div>
          <p className="font-mono text-xl font-extrabold text-ink-primary tabular-nums">
            {formatCurrency(totalInvoiced)}
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Akumulasi invoice diterbitkan
          </p>
        </div>

        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Sudah Dibayar
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
              Terverifikasi
            </span>
          </div>
          <p className="font-mono text-xl font-extrabold text-sem-success tabular-nums">
            {formatCurrency(totalPaid)}
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Pembayaran masuk tercatat
          </p>
        </div>

        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Sisa Piutang
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
              {openInvoices.length} Terbuka
            </span>
          </div>
          <p className="font-mono text-xl font-extrabold text-brand-cyan tabular-nums">
            {formatCurrency(totalRemaining)}
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            Tagihan belum lunas penuh
          </p>
        </div>

        <div className="bento-glass flex flex-col gap-1.5 rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Invoice Lunas
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
              PAID
            </span>
          </div>
          <p className="font-mono text-xl font-extrabold text-ink-primary tabular-nums">
            {statusCounts.PAID} Invoice
          </p>
          <p className="text-[11px] font-medium text-ink-muted">
            {statusCounts.OVERDUE > 0
              ? `${statusCounts.OVERDUE} invoice berstatus overdue`
              : 'Tidak ada invoice overdue'}
          </p>
        </div>
      </section>

      <Tabs
        value={statusFilter}
        onValueChange={(value) => setStatusFilter(value as StatusTab)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="w-full overflow-x-auto sm:w-fit">
            {STATUS_TABS.map((item) => (
              <TabsTrigger key={item.key} value={item.key}>
                <span>{item.label}</span>
                <span className="ml-1 rounded-full bg-slate-900/10 px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums">
                  {statusCounts[item.key]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari invoice, termin, proyek, atau klien..."
              className="h-10 rounded-full bg-white/85 pl-9 text-xs"
            />
          </div>
        </div>
      </Tabs>

      {isDueWeekFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200/90 bg-sky-50/85 px-4 py-3 text-xs text-sky-900">
          <span className="inline-flex items-center gap-2">
            <CalendarClock className="size-4 shrink-0 text-brand-cyan" />
            <span>
              Menampilkan invoice yang{' '}
              <strong className="font-bold">
                jatuh tempo ≤ 7 hari (minggu ini)
              </strong>
              . Klik <strong>Tagih</strong> untuk membuka pratinjau A4 atau
              salin pesan penagihan.
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={clearDueWeekFilter}
            className="h-7 gap-1 border-sky-200 bg-white px-3 text-xs font-bold text-sky-900 hover:bg-sky-100"
          >
            <X className="size-3.5" />
            Tampilkan semua
          </Button>
        </div>
      ) : null}

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-100/80 text-brand-cyan">
                <FileText className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Tidak ada invoice ditemukan
              </p>
              <p className="max-w-xs text-xs text-ink-muted">
                {keyword || statusFilter !== 'ALL'
                  ? 'Coba ubah filter status atau kata kunci pencarian.'
                  : 'Belum ada invoice yang diterbitkan untuk proyek.'}
              </p>
            </div>
          ) : (
            <div className="px-2 py-2 sm:px-3">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>No. Invoice</TableHead>
                    <TableHead>Proyek &amp; Klien</TableHead>
                    <TableHead>Termin</TableHead>
                    <TableHead>Jatuh Tempo</TableHead>
                    <TableHead className="text-right">Total Tagihan</TableHead>
                    <TableHead className="text-right">Dibayar</TableHead>
                    <TableHead className="text-right">Sisa</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs">
                  {filtered.map((invoice) => {
                    const effective = getEffectiveInvoiceStatus(invoice)
                    const isPaid = effective === 'PAID'
                    const daysOverdue = getDaysOverdue(invoice.dueDate)
                    const daysUntil = getDaysUntilDue(invoice.dueDate)
                    const isActiveRow =
                      detailId === invoice.id ||
                      (paymentOpen && paymentInvoiceId === invoice.id)

                    return (
                      <TableRow
                        key={invoice.id}
                        className={isActiveRow ? 'bg-sky-50/75' : undefined}
                      >
                        <TableCell className="font-mono font-bold text-brand-cyan">
                          {invoice.invoiceNumber}
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <p className="font-bold text-ink-primary">
                            {invoice.project.client.companyName}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            <span className="font-mono font-semibold">
                              {invoice.project.projectCode}
                            </span>{' '}
                            • {invoice.project.title}
                            {(invoice.taxRate ?? 0) > 0
                              ? ` • DPP + PPN ${invoice.taxRate}%`
                              : ''}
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
                          {isPaid ? (
                            <span className="text-[11px] text-ink-muted">
                              Lunas
                            </span>
                          ) : daysOverdue > 0 ? (
                            <span className="font-semibold text-[11px] text-sem-danger">
                              Terlambat {daysOverdue} hr
                            </span>
                          ) : (
                            <span className="text-[11px] text-ink-muted">
                              {daysUntil === 0
                                ? 'Jatuh tempo hari ini'
                                : `Dalam ${daysUntil} hari`}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono font-bold text-ink-primary tabular-nums">
                          {formatCurrency(invoice.amount)}
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold text-sem-success tabular-nums">
                          {formatCurrency(invoice.totalPaid)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            'text-right font-mono font-bold tabular-nums',
                            invoice.remaining > 0
                              ? 'text-sem-danger'
                              : 'text-ink-muted',
                          )}
                        >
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
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => setDetailId(invoice.id)}
                              className="h-7 px-2.5 text-xs font-semibold"
                            >
                              Detail
                            </Button>
                            <Button
                              type="button"
                              variant={isPaid ? 'ghost' : 'secondary'}
                              size="xs"
                              onClick={() => setPrintId(invoice.id)}
                              className={cn(
                                'h-7 gap-1 px-2.5 text-xs font-bold',
                                isPaid && 'text-brand-cyan hover:underline',
                              )}
                            >
                              <FileText className="size-3.5" />
                              {isPaid ? 'Cetak A4' : 'Tagih'}
                            </Button>
                            {!isPaid ? (
                              <Button
                                type="button"
                                size="xs"
                                onClick={() => openPayment(invoice.id)}
                                className="h-7 px-3 text-xs font-bold"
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

      {/* Detail Invoice Sheet */}
      <Sheet
        open={Boolean(detailInvoice)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null)
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-lg sm:rounded-l-3xl">
          {detailInvoice ? (
            <>
              <SheetHeader className="pb-2">
                <div className="flex items-start justify-between gap-2 pr-8">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-brand-cyan">
                        {detailInvoice.invoiceNumber}
                      </span>
                      {detailInvoice.termLabel ? (
                        <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-900">
                          {detailInvoice.termLabel}
                        </span>
                      ) : null}
                    </div>
                    <SheetTitle className="text-lg font-extrabold text-ink-primary">
                      {detailInvoice.project.client.companyName}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-ink-muted">
                      <span className="font-mono font-semibold">
                        {detailInvoice.project.projectCode}
                      </span>{' '}
                      — {detailInvoice.project.title}
                    </SheetDescription>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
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

              <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold text-ink-muted">
                      Jatuh Tempo
                    </p>
                    <p className="mt-0.5 font-mono font-bold text-ink-primary">
                      {formatDate(detailInvoice.dueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-ink-muted">
                      Tanggal Terbit
                    </p>
                    <p className="mt-0.5 font-mono font-bold text-ink-primary">
                      {formatDate(detailInvoice.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-ink-muted">
                      Status Proyek
                    </p>
                    <span
                      className={cn(
                        'mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                        PROJECT_STATUS_BADGES[detailInvoice.project.status],
                      )}
                    >
                      {PROJECT_STATUS_LABELS[detailInvoice.project.status]}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-ink-muted">
                      Kontak Klien
                    </p>
                    <p className="mt-0.5 font-bold text-ink-primary">
                      {detailInvoice.project.client.contactPerson}
                    </p>
                  </div>
                  {detailInvoice.termLabel ? (
                    <div className="col-span-2 border-t border-slate-200/80 pt-2.5">
                      <p className="text-[10px] font-semibold text-ink-muted">
                        Termin Pembayaran
                      </p>
                      <p className="mt-0.5 font-bold text-brand-cyan">
                        {detailInvoice.termLabel}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/80 p-4 text-xs">
                  {detailHasTax ? (
                    <>
                      <div className="flex justify-between text-ink-secondary">
                        <span>DPP / Subtotal</span>
                        <span className="font-mono font-semibold text-ink-primary tabular-nums">
                          {formatCurrency(detailSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-ink-secondary">
                        <span>PPN ({detailTaxRate}%)</span>
                        <span className="font-mono font-semibold text-ink-primary tabular-nums">
                          {formatCurrency(detailTaxAmount)}
                        </span>
                      </div>
                    </>
                  ) : null}
                  <div className="flex justify-between text-ink-primary">
                    <span className="font-bold">Total Tagihan</span>
                    <span className="font-mono font-bold tabular-nums">
                      {formatCurrency(detailInvoice.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-secondary">
                    <span>Sudah Dibayar</span>
                    <span className="font-mono font-bold text-sem-success tabular-nums">
                      {formatCurrency(detailInvoice.totalPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-sky-200/80 pt-2">
                    <span className="font-bold text-ink-primary">
                      Sisa Tagihan
                    </span>
                    <span className="font-mono text-base font-extrabold text-sem-danger tabular-nums">
                      {formatCurrency(detailInvoice.remaining)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <p className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">
                    Riwayat Pembayaran
                  </p>
                  {detailInvoice.payments.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 py-6 text-center text-xs font-medium text-ink-muted">
                      Belum ada pembayaran tercatat.
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {detailInvoice.payments.map((payment) => (
                        <li
                          key={payment.id}
                          className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-ink-primary">
                              {payment.method}
                            </p>
                            <p className="mt-0.5 text-[11px] text-ink-muted">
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
                                className="mt-1.5 inline-block text-xs font-bold text-brand-cyan hover:underline"
                              >
                                Lihat bukti transfer →
                              </button>
                            ) : null}
                          </div>
                          <span className="shrink-0 font-mono font-bold text-sem-success tabular-nums">
                            {formatCurrency(payment.amountPaid)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2.5 border-t border-slate-200/70 bg-white/80 p-5 backdrop-blur-md sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 gap-2 sm:flex-1"
                  onClick={() => setPrintId(detailInvoice.id)}
                >
                  <FileText className="size-4" />
                  {getEffectiveInvoiceStatus(detailInvoice) === 'PAID'
                    ? 'Cetak Invoice A4'
                    : 'Tagih / Cetak A4'}
                </Button>
                <Button
                  type="button"
                  className="h-10 gap-2 sm:flex-1"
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

      {/* Create Invoice Sheet */}
      <Sheet
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) {
            setFormErrors({})
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-[460px] sm:rounded-l-3xl">
          <SheetHeader className="pb-2">
            <SheetTitle className="text-lg font-extrabold text-ink-primary">
              Terbitkan Invoice Termin
            </SheetTitle>
            <SheetDescription className="text-xs text-ink-muted">
              Pilih proyek, termin pembayaran, dan jatuh tempo. Nomor invoice
              dibuat otomatis (INV-YYYY-XXX).
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={handleCreateInvoice}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5"
          >
            <div className="space-y-1.5">
              <Label
                htmlFor="invoice-project"
                className="text-xs font-bold text-ink-secondary"
              >
                Proyek / SPK <span className="text-sem-danger">*</span>
              </Label>
              <Select
                items={Object.fromEntries(
                  selectableProjects.map((project) => [
                    project.id,
                    `${project.projectCode} — ${project.client.companyName}`,
                  ]),
                )}
                value={projectId || null}
                onValueChange={(value) =>
                  handleSelectProject(typeof value === 'string' ? value : '')
                }
              >
                <SelectTrigger
                  id="invoice-project"
                  aria-invalid={Boolean(formErrors.projectId)}
                  aria-describedby={
                    formErrors.projectId ? 'invoice-project-error' : undefined
                  }
                  className="h-10 w-full rounded-2xl bg-white"
                >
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
              <FieldError
                id="invoice-project-error"
                message={formErrors.projectId}
              />
            </div>

            {selectedProject ? (
              <div className="flex flex-col gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-xs text-ink-secondary">
                <p className="truncate font-bold text-ink-primary">
                  {selectedProject.title}
                </p>
                <div className="mt-0.5 flex justify-between">
                  <span>Nilai kontrak</span>
                  <span className="font-mono font-semibold text-ink-primary tabular-nums">
                    {formatCurrency(selectedProject.contractValue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sudah ditagih</span>
                  <span className="font-mono font-semibold text-ink-primary tabular-nums">
                    {formatCurrency(selectedAlreadyInvoiced)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between border-t border-slate-200/80 pt-1.5">
                  <span className="font-bold text-ink-primary">
                    Sisa kuota kontrak
                  </span>
                  <span
                    className={cn(
                      'font-mono font-extrabold tabular-nums',
                      selectedRemainingQuota > 0
                        ? 'text-brand-cyan'
                        : 'text-sem-danger',
                    )}
                  >
                    {formatCurrency(selectedRemainingQuota)}
                  </span>
                </div>
                {amount !== null &&
                amount > 0 &&
                amount <= selectedRemainingQuota ? (
                  <div className="flex justify-between text-[11px] text-ink-muted">
                    <span>Sisa kuota setelah invoice ini</span>
                    <span className="font-mono font-bold text-sem-success tabular-nums">
                      {formatCurrency(selectedRemainingQuota - amount)}
                    </span>
                  </div>
                ) : null}
                {selectedRemainingQuota === 0 ? (
                  <p className="mt-1 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                    Seluruh nilai kontrak proyek ini sudah ditagih 100%.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-ink-secondary">
                Preset Termin
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {INVOICE_TERM_PRESETS.map((preset) => {
                  const isActive = activePreset === preset.key
                  const previewAmount =
                    selectedProject && preset.ratio !== null
                      ? preset.key === 'PELUNASAN'
                        ? selectedRemainingQuota
                        : Math.min(
                            Math.round(
                              selectedProject.contractValue * preset.ratio,
                            ),
                            selectedRemainingQuota,
                          )
                      : null

                  return (
                    <button
                      key={preset.key}
                      type="button"
                      disabled={
                        !selectedProject || selectedRemainingQuota <= 0
                      }
                      onClick={() => handleSelectPreset(preset.key)}
                      className={cn(
                        'flex flex-col items-start rounded-2xl border px-3 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-50',
                        isActive
                          ? 'border-brand-cyan bg-sky-50/90 text-sky-950 ring-2 ring-sky-200/80'
                          : 'border-slate-200/90 bg-white text-ink-primary hover:border-brand-cyan/40 hover:bg-sky-50/50',
                      )}
                    >
                      <span className="text-xs font-bold">{preset.label}</span>
                      {previewAmount !== null ? (
                        <span className="mt-0.5 font-mono text-[10px] font-semibold text-ink-muted tabular-nums">
                          {formatCurrency(previewAmount)}
                        </span>
                      ) : (
                        <span className="mt-0.5 text-[10px] text-ink-muted">
                          Isi nominal manual
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="invoice-term-label"
                className="text-xs font-bold text-ink-secondary"
              >
                Label Termin
              </Label>
              <Input
                id="invoice-term-label"
                value={termLabel}
                onChange={(event) => {
                  setTermLabel(event.target.value)
                  if (formErrors.termLabel) {
                    setFormErrors((prev) => ({ ...prev, termLabel: undefined }))
                  }
                }}
                placeholder="Contoh: DP 30%, Termin Progres 50%, Pelunasan Sisa"
                disabled={!selectedProject}
                aria-invalid={Boolean(formErrors.termLabel)}
                aria-describedby={
                  formErrors.termLabel ? 'invoice-term-label-error' : undefined
                }
                className="h-10 rounded-2xl bg-white"
              />
              <FieldError
                id="invoice-term-label-error"
                message={formErrors.termLabel}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="invoice-amount"
                className="text-xs font-bold text-ink-secondary"
              >
                Nominal Tagihan (Rp) <span className="text-sem-danger">*</span>
              </Label>
              <CurrencyInput
                id="invoice-amount"
                value={amount}
                disabled={!selectedProject || selectedRemainingQuota <= 0}
                invalid={Boolean(formErrors.amount || exceedsContractQuota)}
                describedBy={
                  formErrors.amount || exceedsContractQuota
                    ? 'invoice-amount-error'
                    : undefined
                }
                onValueChange={(nextValue) => {
                  setAmount(nextValue)
                  setActivePreset('CUSTOM')
                  setFormErrors((prev) => ({ ...prev, amount: undefined }))
                }}
                className="h-11 rounded-2xl bg-white font-mono text-sm font-extrabold"
              />
              <FieldError
                id="invoice-amount-error"
                message={
                  formErrors.amount ??
                  (exceedsContractQuota
                    ? `Nominal melebihi sisa kuota kontrak (${formatCurrency(selectedRemainingQuota)}).`
                    : null)
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="invoice-tax-rate"
                className="text-xs font-bold text-ink-secondary"
              >
                PPN / Pajak
              </Label>
              <Select
                items={TAX_RATE_ITEMS}
                value={taxRateMode}
                onValueChange={(value) =>
                  setTaxRateMode(
                    value === '0' || value === '11' ? value : 'AUTO',
                  )
                }
              >
                <SelectTrigger
                  id="invoice-tax-rate"
                  className="h-10 w-full rounded-2xl bg-white"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    Object.entries(TAX_RATE_ITEMS) as [TaxRateMode, string][]
                  ).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="invoice-due-date"
                className="text-xs font-bold text-ink-secondary"
              >
                Jatuh Tempo <span className="text-sem-danger">*</span>
              </Label>
              <DatePresetInput
                id="invoice-due-date"
                value={dueDate}
                presets={INVOICE_DUE_PRESETS}
                invalid={Boolean(formErrors.dueDate)}
                describedBy={
                  formErrors.dueDate ? 'invoice-due-date-error' : undefined
                }
                onChange={(nextDate) => {
                  setDueDate(nextDate)
                  setFormErrors((prev) => ({ ...prev, dueDate: undefined }))
                }}
                className="rounded-2xl bg-white"
              />
              <FieldError
                id="invoice-due-date-error"
                message={formErrors.dueDate}
              />
            </div>

            <div className="mt-auto flex items-center gap-2.5 border-t border-slate-200/70 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
                disabled={createInvoice.isPending}
                className="h-11 px-5"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={createInvoice.isPending || exceedsContractQuota}
                className="h-11 flex-1 text-xs font-bold"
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
