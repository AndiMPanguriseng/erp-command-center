import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSignature,
  FileText,
  Handshake,
  Loader2,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Send,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/forms/currency-input'
import { FieldError } from '@/components/forms/field-error'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateContractFromQuotation,
  useQuotationList,
  useQuotations,
  useUpdateQuotationStatus,
} from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/format'
import {
  CLIENT_TYPE_LABELS,
  QUOTATION_STATUS_BADGES,
  QUOTATION_STATUS_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { QuotationStatus } from '@/types/contracts'
import type { Quotation, UpdatableQuotationStatus } from '@/types/sales'

const STATUS_ORDER: QuotationStatus[] = [
  'DRAFT',
  'SENT',
  'NEGOTIATION',
  'WON',
  'LOST',
]

const STATUS_FILTER_ITEMS: Record<string, string> = {
  ALL: 'Semua Status',
  ...Object.fromEntries(
    STATUS_ORDER.map((status) => [status, QUOTATION_STATUS_LABELS[status]]),
  ),
}

const PAGE_SIZE_OPTIONS = [10, 20, 50]

export function QuotationsPage() {
  const navigate = useNavigate()
  const summaryQuery = useQuotations()
  const updateStatusMutation = useUpdateQuotationStatus()
  const createContractMutation = useCreateContractFromQuotation()

  const [statusFilter, setStatusFilter] = useState<QuotationStatus | 'ALL'>(
    'ALL',
  )
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [confirmQuotation, setConfirmQuotation] = useState<{
    quotation: Quotation
    status: UpdatableQuotationStatus
  } | null>(null)
  const [contractQuotation, setContractQuotation] = useState<Quotation | null>(
    null,
  )
  const [contractValue, setContractValue] = useState<number | null>(null)
  const [termsAndCond, setTermsAndCond] = useState('')
  const [contractValueError, setContractValueError] = useState<string | null>(
    null,
  )
  const [contractError, setContractError] = useState<string | null>(null)

  const listQuery = useQuotationList({
    page,
    limit,
    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  })

  const allQuotations = summaryQuery.data ?? []
  const quotations = listQuery.data?.data ?? []
  const meta = listQuery.data?.meta
  const totalPages = meta?.totalPages ?? 1
  const totalItems = meta?.total ?? 0

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (meta && page > meta.totalPages) {
      setPage(meta.totalPages)
    }
  }, [meta, page])

  const summary = useMemo(
    () =>
      STATUS_ORDER.map((status) => {
        const items = allQuotations.filter((item) => item.status === status)
        return {
          status,
          count: items.length,
          value: items.reduce((total, item) => total + item.totalAmount, 0),
        }
      }),
    [allQuotations],
  )

  const handleUpdateStatus = (
    quotation: Quotation,
    status: UpdatableQuotationStatus,
  ) => {
    updateStatusMutation.mutate(
      { id: quotation.id, payload: { status } },
      {
        onSuccess: () => {
          toast.success(
            `${quotation.quotationCode} → ${QUOTATION_STATUS_LABELS[status]}`,
          )
          setConfirmQuotation(null)
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    )
  }

  const openContractDialog = (quotation: Quotation) => {
    setContractQuotation(quotation)
    setContractValue(quotation.totalAmount)
    setTermsAndCond(
      `Ketentuan pembayaran:\n- Termin 1 (DP 30%): dibayar setelah kontrak ditandatangani.\n- Termin 2 (Pelunasan 70%): dibayar setelah BAST ditandatangani.\n\nPekerjaan dilaksanakan sesuai lingkup penawaran ${quotation.quotationCode}.`,
    )
    setContractValueError(null)
    setContractError(null)
  }

  const handleCreateContract = () => {
    if (!contractQuotation) {
      return
    }
    if (
      contractValue === null ||
      !Number.isFinite(contractValue) ||
      contractValue <= 0
    ) {
      setContractValueError('Nilai kontrak wajib diisi dan lebih dari Rp 0.')
      return
    }
    setContractValueError(null)
    setContractError(null)
    createContractMutation.mutate(
      {
        quotationId: contractQuotation.id,
        payload: {
          totalValue: contractValue,
          termsAndCond: termsAndCond.trim() || undefined,
        },
      },
      {
        onSuccess: (contract) => {
          toast.success(
            `Kontrak ${contract.contractNumber} dibuat dan diajukan ke Owner`,
          )
          setContractQuotation(null)
          navigate(`/sales/contracts?selected=${contract.id}`)
        },
        onError: (error) => setContractError(getApiErrorMessage(error)),
      },
    )
  }

  if (summaryQuery.isLoading || listQuery.isLoading) {
    return (
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">Memuat data quotation...</span>
      </div>
    )
  }

  if (summaryQuery.isError || listQuery.isError) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Gagal memuat data quotation
          </p>
          <p className="text-xs text-ink-secondary">
            Terjadi kendala koneksi ke server. Silakan coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => {
              void Promise.all([summaryQuery.refetch(), listQuery.refetch()])
            }}
          >
            <RefreshCw className="size-3.5" />
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Daftar Quotation &amp; RAB
          </h1>
          <p className="text-sm text-ink-secondary">
            Susun penawaran RAB, pantau status negosiasi, dan konversi menjadi
            kontrak.
          </p>
        </div>
        <Button
          type="button"
          className="w-fit gap-2"
          render={<Link to="/sales/quotations/new" />}
        >
          <Plus className="size-4" />
          Buat Quotation RAB
        </Button>
      </header>

      <section
        aria-label="Ringkasan status quotation"
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
      >
        {summary.map((entry) => {
          const isSelected = statusFilter === entry.status
          return (
            <button
              key={entry.status}
              type="button"
              onClick={() => {
                setStatusFilter((prev) =>
                  prev === entry.status ? 'ALL' : entry.status,
                )
                setPage(1)
              }}
              className={cn(
                'bento-glass flex flex-col gap-1.5 rounded-2xl p-4 text-left transition-all hover:shadow-rail',
                isSelected && 'ring-2 ring-brand-cyan/60',
              )}
            >
              <span
                className={cn(
                  'w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                  QUOTATION_STATUS_BADGES[entry.status],
                )}
              >
                {QUOTATION_STATUS_LABELS[entry.status]}
              </span>
              <span className="font-mono text-2xl font-extrabold text-ink-primary tabular-nums">
                {entry.count}
                <span className="ml-1 font-sans text-[11px] font-semibold text-ink-muted">
                  quotation
                </span>
              </span>
              <span className="font-mono text-[11px] font-semibold text-ink-secondary tabular-nums">
                {formatCurrency(entry.value)}
              </span>
            </button>
          )
        })}
      </section>

      <Card className="py-0">
        <CardHeader className="flex flex-col gap-3 border-b border-slate-200/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="flex items-center gap-2">
              Daftar Quotation ({totalItems})
              {listQuery.isFetching ? (
                <Loader2 className="size-3.5 animate-spin text-brand-cyan" />
              ) : null}
            </CardTitle>
            <CardDescription>
              Urut prioritas: Terkirim, Negosiasi, Deal Won, Ditolak, lalu
              Draft. Gunakan menu titik tiga untuk aksi.
            </CardDescription>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              items={STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value) => {
                if (typeof value === 'string') {
                  setStatusFilter(value as QuotationStatus | 'ALL')
                  setPage(1)
                }
              }}
            >
              <SelectTrigger
                aria-label="Filter status quotation"
                className="h-9 w-full rounded-full bg-white/90 text-xs sm:w-44"
              >
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_FILTER_ITEMS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-muted" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari kode, klien, atau judul..."
                className="h-9 rounded-full bg-white/90 pl-9 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {quotations.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-50 text-brand-cyan">
                <FileText className="size-5" />
              </span>
              <p className="text-sm font-bold text-ink-primary">
                Tidak ada quotation ditemukan
              </p>
              <p className="max-w-xs text-xs text-ink-secondary">
                Ubah filter atau kata kunci, atau buat quotation baru melalui
                tombol Buat Quotation RAB.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Klien</TableHead>
                    <TableHead>Judul &amp; Layanan</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead className="text-right">Total + PPN</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotations.map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell className="font-mono text-xs font-bold whitespace-nowrap text-brand-cyan">
                        <Link
                          to={`/sales/quotations/${quotation.id}`}
                          className="hover:underline"
                        >
                          {quotation.quotationCode}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-ink-primary">
                            {quotation.client.companyName}
                          </span>
                          <span className="text-[11px] text-ink-muted">
                            {CLIENT_TYPE_LABELS[quotation.client.type]}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[260px] whitespace-normal">
                        <div className="flex flex-col gap-1">
                          <span className="line-clamp-2 text-xs font-semibold text-ink-primary">
                            {quotation.title}
                          </span>
                          <span
                            className={cn(
                              'w-fit rounded-full border px-2 py-0.5 text-[10px] font-bold',
                              SERVICE_TYPE_BADGES[quotation.serviceType],
                            )}
                          >
                            {SERVICE_TYPE_LABELS[quotation.serviceType]}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap text-ink-muted">
                        {formatDate(quotation.createdAt)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold whitespace-nowrap text-ink-primary tabular-nums">
                        <div className="flex flex-col items-end">
                          <span>{formatCurrency(quotation.totalAmount)}</span>
                          {quotation.taxRate > 0 ? (
                            <span className="font-sans text-[10px] font-semibold text-ink-muted">
                              Termasuk PPN {quotation.taxRate}%
                            </span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap',
                            QUOTATION_STATUS_BADGES[quotation.status],
                          )}
                        >
                          {QUOTATION_STATUS_LABELS[quotation.status]}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            aria-label={`Aksi quotation ${quotation.quotationCode}`}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-ink-secondary shadow-xs transition-colors hover:border-brand-cyan/40 hover:bg-sky-50 hover:text-brand-cyan"
                          >
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              className="cursor-pointer gap-2"
                              onClick={() =>
                                navigate(`/sales/quotations/${quotation.id}`)
                              }
                            >
                              <Eye className="size-3.5" />
                              Lihat Detail
                            </DropdownMenuItem>

                            {quotation.status === 'DRAFT' ? (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  disabled={updateStatusMutation.isPending}
                                  onClick={() =>
                                    handleUpdateStatus(quotation, 'SENT')
                                  }
                                >
                                  <Send className="size-3.5" />
                                  Kirim ke Klien
                                </DropdownMenuItem>
                              </>
                            ) : null}

                            {quotation.status === 'SENT' ? (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  disabled={updateStatusMutation.isPending}
                                  onClick={() =>
                                    handleUpdateStatus(quotation, 'NEGOTIATION')
                                  }
                                >
                                  <Handshake className="size-3.5" />
                                  Negosiasi
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  onClick={() => openContractDialog(quotation)}
                                >
                                  <FileSignature className="size-3.5" />
                                  Buat Kontrak
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  variant="destructive"
                                  className="cursor-pointer gap-2"
                                  onClick={() =>
                                    setConfirmQuotation({
                                      quotation,
                                      status: 'LOST',
                                    })
                                  }
                                >
                                  <XCircle className="size-3.5" />
                                  Tolak
                                </DropdownMenuItem>
                              </>
                            ) : null}

                            {quotation.status === 'NEGOTIATION' ? (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  onClick={() => openContractDialog(quotation)}
                                >
                                  <FileSignature className="size-3.5" />
                                  Buat Kontrak
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  variant="destructive"
                                  className="cursor-pointer gap-2"
                                  onClick={() =>
                                    setConfirmQuotation({
                                      quotation,
                                      status: 'LOST',
                                    })
                                  }
                                >
                                  <XCircle className="size-3.5" />
                                  Tolak
                                </DropdownMenuItem>
                              </>
                            ) : null}

                            {quotation.status === 'WON' &&
                            quotation.contract ? (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  onClick={() =>
                                    navigate(
                                      `/sales/contracts?selected=${quotation.contract?.id}`,
                                    )
                                  }
                                >
                                  <FileSignature className="size-3.5" />
                                  Lihat Kontrak
                                </DropdownMenuItem>
                              </>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <div className="flex flex-col gap-2 border-t border-slate-200/70 bg-white/50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
              Halaman {meta?.page ?? page} dari {totalPages} • {totalItems}{' '}
              quotation
            </p>
            <div className="flex items-center gap-2">
              <select
                aria-label="Jumlah baris per halaman"
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value))
                  setPage(1)
                }}
                className="h-8 cursor-pointer rounded-full border border-slate-200/90 bg-white/90 px-3 text-xs font-semibold text-ink-primary outline-none focus:border-brand-cyan"
              >
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option} / hal
                  </option>
                ))}
              </select>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft className="size-3" />
                Sebelumnya
              </Button>
              <Button
                type="button"
                size="xs"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                Berikutnya
                <ChevronRight className="size-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={confirmQuotation !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmQuotation(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Tolak quotation{' '}
              <span className="font-mono">
                {confirmQuotation?.quotation.quotationCode ?? ''}
              </span>
              ?
            </DialogTitle>
            <DialogDescription className="text-xs">
              Quotation akan berstatus LOST dan tidak dapat dikonversi menjadi
              kontrak.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmQuotation(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="bg-sem-danger text-white hover:bg-rose-700"
              disabled={updateStatusMutation.isPending}
              onClick={() => {
                if (confirmQuotation) {
                  handleUpdateStatus(
                    confirmQuotation.quotation,
                    confirmQuotation.status,
                  )
                }
              }}
            >
              {updateStatusMutation.isPending ? 'Memproses...' : 'Tandai LOST'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={contractQuotation !== null}
        onOpenChange={(open) => {
          if (!open) {
            setContractQuotation(null)
            setContractValueError(null)
            setContractError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSignature className="size-4 text-brand-cyan" />
              Buat Kontrak dari{' '}
              <span className="font-mono">
                {contractQuotation?.quotationCode ?? 'Quotation'}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Quotation akan ditandai WON dan kontrak diajukan ke Owner untuk
              disetujui.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-sky-200/90 bg-sky-50/80 px-3.5 py-2.5">
              <p className="text-xs font-bold text-ink-primary">
                {contractQuotation?.client.companyName}
              </p>
              <p className="text-[11px] text-ink-secondary">
                {contractQuotation?.title}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="contract-value"
                className="text-xs font-bold text-ink-secondary"
              >
                Nilai Kontrak (Rp) <span className="text-sem-danger">*</span>
              </Label>
              <CurrencyInput
                id="contract-value"
                value={contractValue}
                invalid={Boolean(contractValueError)}
                describedBy={
                  contractValueError ? 'contract-value-error' : undefined
                }
                onValueChange={(nextValue) => {
                  setContractValue(nextValue)
                  if (contractValueError) {
                    setContractValueError(null)
                  }
                }}
              />
              <FieldError
                id="contract-value-error"
                message={contractValueError}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="contract-terms"
                className="text-xs font-bold text-ink-secondary"
              >
                Syarat &amp; Ketentuan
              </Label>
              <Textarea
                id="contract-terms"
                rows={5}
                value={termsAndCond}
                onChange={(event) => setTermsAndCond(event.target.value)}
                className="rounded-2xl bg-white/95"
              />
            </div>

            <FieldError message={contractError} />
          </div>

          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setContractQuotation(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={createContractMutation.isPending}
              onClick={handleCreateContract}
            >
              {createContractMutation.isPending
                ? 'Memproses...'
                : 'Buat Kontrak & Ajukan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
