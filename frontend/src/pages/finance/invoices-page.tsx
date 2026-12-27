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
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { KpiCard } from '@/components/dashboard/kpi-card'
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
        <Loader2 className="size-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat invoice...</p>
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
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar &amp; Buat Invoice
          </h1>
          <p className="text-sm text-slate-500">
            Terbitkan tagihan termin proyek, pantau pelunasan, dan cetak invoice
            A4.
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
            className="gap-2 bg-sky-700 hover:bg-sky-800"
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
              placeholder="Cari invoice, termin, proyek, atau klien..."
              className="h-9 bg-white pl-8 text-xs"
            />
          </div>
        </div>
      </Tabs>

      {isDueWeekFilter ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50/80 px-3.5 py-2 text-xs text-sky-900">
          <span className="inline-flex items-center gap-2">
            <CalendarClock className="size-4 shrink-0 text-sky-700" />
            <span>
              Menampilkan invoice yang{' '}
              <strong className="font-semibold">
                jatuh tempo ≤ 7 hari (minggu ini)
              </strong>
              . Klik <strong>Tagih</strong> untuk membuka invoice sisa
              pembayaran, simpan PDF, atau salin pesan penagihan.
            </span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearDueWeekFilter}
            className="h-7 gap-1 border-sky-200 bg-white text-xs text-sky-800 hover:bg-sky-100"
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
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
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
                                  ? 'border-sky-200 bg-sky-50/70 font-semibold text-sky-800 hover:bg-sky-100'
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
                                className="h-7 bg-sky-700 px-2 text-xs hover:bg-sky-800"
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
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-sky-700">
                        {detailInvoice.invoiceNumber}
                      </span>
                      {detailInvoice.termLabel ? (
                        <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                          {detailInvoice.termLabel}
                        </span>
                      ) : null}
                    </div>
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
                  {detailInvoice.termLabel ? (
                    <div className="col-span-2 border-t border-slate-200 pt-2">
                      <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                        Termin Pembayaran
                      </p>
                      <p className="font-semibold text-sky-800">
                        {detailInvoice.termLabel}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5 rounded-lg border border-sky-200 bg-sky-50/80 px-3 py-2.5 text-xs">
                  {detailHasTax ? (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span>DPP / Subtotal</span>
                        <span className="font-medium tabular-nums text-slate-800">
                          {formatCurrency(detailSubtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>PPN ({detailTaxRate}%)</span>
                        <span className="font-medium tabular-nums text-slate-800">
                          {formatCurrency(detailTaxAmount)}
                        </span>
                      </div>
                    </>
                  ) : null}
                  <div className="flex justify-between text-slate-700">
                    <span className="font-semibold">Total Tagihan</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {formatCurrency(detailInvoice.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Sudah Dibayar</span>
                    <span className="font-medium tabular-nums text-emerald-600">
                      {formatCurrency(detailInvoice.totalPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-sky-200 pt-1.5">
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
                                className="mt-1 inline-block font-semibold text-sky-700 hover:underline"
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
                  className="gap-2 bg-sky-700 hover:bg-sky-800 sm:flex-1"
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

      <Sheet
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) {
            setFormErrors({})
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Formulir Terbitkan Invoice</SheetTitle>
            <SheetDescription>
              Pilih proyek, termin pembayaran, dan tanggal jatuh tempo. Nomor
              invoice dibuat otomatis (INV-YYYY-XXX).
            </SheetDescription>
          </SheetHeader>
          <form
            onSubmit={handleCreateInvoice}
            noValidate
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
          >
            <div className="space-y-1">
              <Label htmlFor="invoice-project">
                Proyek / SPK <span className="text-rose-600">*</span>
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
                  className="w-full bg-white"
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
              <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
                <p className="truncate font-semibold text-slate-900">
                  {selectedProject.title}
                </p>
                <div className="mt-0.5 flex justify-between">
                  <span>Nilai kontrak</span>
                  <span className="font-medium tabular-nums text-slate-800">
                    {formatCurrency(selectedProject.contractValue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Sudah ditagih</span>
                  <span className="font-medium tabular-nums text-slate-800">
                    {formatCurrency(selectedAlreadyInvoiced)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between border-t border-slate-200 pt-1">
                  <span className="font-semibold text-slate-700">
                    Sisa kuota kontrak
                  </span>
                  <span
                    className={cn(
                      'font-bold tabular-nums',
                      selectedRemainingQuota > 0
                        ? 'text-sky-800'
                        : 'text-rose-600',
                    )}
                  >
                    {formatCurrency(selectedRemainingQuota)}
                  </span>
                </div>
                {amount !== null &&
                amount > 0 &&
                amount <= selectedRemainingQuota ? (
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Sisa kuota setelah invoice ini</span>
                    <span className="font-semibold tabular-nums text-emerald-700">
                      {formatCurrency(selectedRemainingQuota - amount)}
                    </span>
                  </div>
                ) : null}
                {selectedRemainingQuota === 0 ? (
                  <p className="mt-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                    Seluruh nilai kontrak proyek ini sudah ditagih 100%.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label>Preset Termin</Label>
              <div className="grid grid-cols-2 gap-1.5">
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
                        'flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                        isActive
                          ? 'border-sky-600 bg-sky-50 text-sky-900 ring-1 ring-sky-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
                      )}
                    >
                      <span className="text-xs font-semibold">
                        {preset.label}
                      </span>
                      {previewAmount !== null ? (
                        <span className="text-[10px] font-medium tabular-nums text-slate-500">
                          {formatCurrency(previewAmount)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          Isi nominal manual
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="invoice-term-label">Label Termin</Label>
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
                className="bg-white"
              />
              <FieldError
                id="invoice-term-label-error"
                message={formErrors.termLabel}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="invoice-amount">
                Nominal Tagihan (Rp) <span className="text-rose-600">*</span>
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
                className="bg-white"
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

            <div className="space-y-1">
              <Label htmlFor="invoice-tax-rate">PPN / Pajak</Label>
              <Select
                items={TAX_RATE_ITEMS}
                value={taxRateMode}
                onValueChange={(value) =>
                  setTaxRateMode(
                    value === '0' || value === '11' ? value : 'AUTO',
                  )
                }
              >
                <SelectTrigger id="invoice-tax-rate" className="w-full bg-white">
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

            <div className="space-y-1">
              <Label htmlFor="invoice-due-date">
                Jatuh Tempo <span className="text-rose-600">*</span>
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
                className="bg-white"
              />
              <FieldError
                id="invoice-due-date-error"
                message={formErrors.dueDate}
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
                disabled={createInvoice.isPending || exceedsContractQuota}
                className="bg-sky-700 hover:bg-sky-800"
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
