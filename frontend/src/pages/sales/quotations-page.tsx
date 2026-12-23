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
  useClients,
  useCreateContractFromQuotation,
  useCreateQuotation,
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
  const clientsQuery = useClients()
  const summaryQuery = useQuotations()
  const createQuotationMutation = useCreateQuotation()
  const updateStatusMutation = useUpdateQuotationStatus()
  const createContractMutation = useCreateContractFromQuotation()

  const [createOpen, setCreateOpen] = useState(false)
  const [clientId, setClientId] = useState('')
  const [title, setTitle] = useState('')
  const [scopeOfWork, setScopeOfWork] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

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
  const [contractValue, setContractValue] = useState('')
  const [termsAndCond, setTermsAndCond] = useState('')
  const [contractError, setContractError] = useState<string | null>(null)

  const listQuery = useQuotationList({
    page,
    limit,
    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  })

  const clients = clientsQuery.data ?? []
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

  const clientItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const client of clients) {
      items[client.id] = `${client.companyName} (${CLIENT_TYPE_LABELS[client.type]})`
    }
    return items
  }, [clients])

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

  const selectedClient = clients.find((client) => client.id === clientId)

  const resetForm = () => {
    setClientId('')
    setTitle('')
    setScopeOfWork('')
    setTotalAmount('')
    setValidUntil('')
    setFormError(null)
  }

  const handleCreateQuotation = () => {
    const amount = Number(totalAmount)
    if (!clientId) {
      setFormError('Pilih klien terlebih dahulu.')
      return
    }
    if (!title.trim()) {
      setFormError('Judul penawaran wajib diisi.')
      return
    }
    if (!scopeOfWork.trim()) {
      setFormError('Lingkup pekerjaan wajib diisi.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Total nilai penawaran harus lebih dari 0.')
      return
    }
    setFormError(null)
    createQuotationMutation.mutate(
      {
        clientId,
        title: title.trim(),
        scopeOfWork: scopeOfWork.trim(),
        totalAmount: amount,
        validUntil: validUntil || undefined,
      },
      {
        onSuccess: (quotation) => {
          toast.success(`Quotation ${quotation.quotationCode} tersimpan`)
          resetForm()
          setCreateOpen(false)
          setPage(1)
        },
        onError: (error) => setFormError(getApiErrorMessage(error)),
      },
    )
  }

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
    setContractValue(String(quotation.totalAmount))
    setTermsAndCond(
      `Ketentuan pembayaran:\n- Termin 1 (DP 30%): dibayar setelah kontrak ditandatangani.\n- Termin 2 (Pelunasan 70%): dibayar setelah BAST ditandatangani.\n\nPekerjaan dilaksanakan sesuai lingkup penawaran ${quotation.quotationCode}.`,
    )
    setContractError(null)
  }

  const handleCreateContract = () => {
    if (!contractQuotation) {
      return
    }
    const value = Number(contractValue)
    if (!Number.isFinite(value) || value <= 0) {
      setContractError('Nilai kontrak harus lebih dari 0.')
      return
    }
    setContractError(null)
    createContractMutation.mutate(
      {
        quotationId: contractQuotation.id,
        payload: {
          totalValue: value,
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

  if (
    clientsQuery.isLoading ||
    summaryQuery.isLoading ||
    listQuery.isLoading
  ) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat data quotation...</span>
      </div>
    )
  }

  if (clientsQuery.isError || summaryQuery.isError || listQuery.isError) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Gagal memuat data quotation
          </p>
          <p className="text-xs text-slate-500">
            Terjadi kendala koneksi ke server. Silakan coba lagi.
          </p>
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => {
              void Promise.all([
                clientsQuery.refetch(),
                summaryQuery.refetch(),
                listQuery.refetch(),
              ])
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
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Buat &amp; Kelola Quotation
          </h1>
          <p className="text-sm text-slate-500">
            Susun penawaran, pantau status negosiasi, dan konversi menjadi
            kontrak.
          </p>
        </div>
        <Button
          type="button"
          className="w-fit gap-2 bg-indigo-600 hover:bg-indigo-700"
          onClick={() => {
            resetForm()
            setCreateOpen(true)
          }}
        >
          <Plus className="size-4" />
          Buat Quotation
        </Button>
      </header>

      <section
        aria-label="Ringkasan status quotation"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {summary.map((entry) => (
          <Card
            key={entry.status}
            className="border border-slate-200 shadow-sm"
          >
            <CardContent className="flex flex-col gap-1.5 py-3">
              <span
                className={cn(
                  'w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                  QUOTATION_STATUS_BADGES[entry.status],
                )}
              >
                {QUOTATION_STATUS_LABELS[entry.status]}
              </span>
              <span className="text-xl font-bold tabular-nums text-slate-900">
                {entry.count}
                <span className="ml-1 text-[11px] font-medium text-slate-500">
                  quotation
                </span>
              </span>
              <span className="text-[11px] font-semibold tabular-nums text-slate-600">
                {formatCurrency(entry.value)}
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              Daftar Quotation ({totalItems})
              {listQuery.isFetching ? (
                <Loader2 className="size-3.5 animate-spin text-indigo-500" />
              ) : null}
            </CardTitle>
            <CardDescription className="text-xs">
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
                className="h-9 w-full bg-white text-xs sm:w-40"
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
              <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari kode, klien, atau judul..."
                className="h-9 bg-white pl-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {quotations.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FileText className="size-5" />
              </span>
              <p className="text-sm font-semibold text-slate-900">
                Tidak ada quotation ditemukan
              </p>
              <p className="max-w-xs text-xs text-slate-500">
                Ubah filter atau kata kunci, atau buat quotation baru melalui
                tombol Buat Quotation.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Klien</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead className="text-right">Nilai</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotations.map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell className="font-mono text-xs font-semibold whitespace-nowrap text-indigo-600">
                        <Link
                          to={`/sales/quotations/${quotation.id}`}
                          className="hover:underline"
                        >
                          {quotation.quotationCode}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-slate-900">
                            {quotation.client.companyName}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {CLIENT_TYPE_LABELS[quotation.client.type]}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <span className="line-clamp-2 text-xs text-slate-600">
                          {quotation.title}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-slate-500">
                        {formatDate(quotation.createdAt)}
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold whitespace-nowrap tabular-nums text-slate-900">
                        {formatCurrency(quotation.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap',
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
                            className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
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
                                    handleUpdateStatus(
                                      quotation,
                                      'NEGOTIATION',
                                    )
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

          <div className="flex flex-col gap-2 border-t border-slate-100 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-slate-500">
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
                className="h-8 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500"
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
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) {
            resetForm()
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Plus className="size-4 text-indigo-600" />
              Buat Quotation
            </DialogTitle>
            <DialogDescription className="text-xs">
              Kode penawaran QT-YYYY-XXX dibuat otomatis oleh sistem. Status
              awal adalah Draft.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold">
                Pilih Klien <span className="text-rose-600">*</span>
              </Label>
              <Select
                items={clientItems}
                value={clientId || null}
                onValueChange={(value) =>
                  setClientId(typeof value === 'string' ? value : '')
                }
              >
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Pilih klien" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.companyName} ({CLIENT_TYPE_LABELS[client.type]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedClient ? (
                <p className="text-[11px] text-slate-500">
                  PIC: {selectedClient.contactPerson} • {selectedClient.phone}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quotation-title" className="text-xs font-semibold">
                Judul Penawaran <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="quotation-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Upgrade Trafo 630 kVA"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quotation-scope" className="text-xs font-semibold">
                Lingkup Pekerjaan <span className="text-rose-600">*</span>
              </Label>
              <Textarea
                id="quotation-scope"
                rows={4}
                value={scopeOfWork}
                onChange={(event) => setScopeOfWork(event.target.value)}
                placeholder="Tuliskan rincian lingkup pekerjaan per baris..."
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="quotation-amount"
                  className="text-xs font-semibold"
                >
                  Total Nilai Penawaran (Rp){' '}
                  <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="quotation-amount"
                  type="number"
                  min={0}
                  step={1000}
                  value={totalAmount}
                  onChange={(event) => setTotalAmount(event.target.value)}
                  placeholder="150000000"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="quotation-valid"
                  className="text-xs font-semibold"
                >
                  Berlaku Sampai
                </Label>
                <Input
                  id="quotation-valid"
                  type="date"
                  value={validUntil}
                  onChange={(event) => setValidUntil(event.target.value)}
                />
              </div>
            </div>

            {totalAmount && Number(totalAmount) > 0 ? (
              <span className="text-sm font-bold tabular-nums text-indigo-600">
                {formatCurrency(Number(totalAmount))}
              </span>
            ) : null}

            {formError ? (
              <p className="text-[11px] font-semibold text-rose-600">
                {formError}
              </p>
            ) : null}
          </div>

          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCreateOpen(false)
                resetForm()
              }}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="gap-2 bg-indigo-600 hover:bg-indigo-700"
              disabled={createQuotationMutation.isPending}
              onClick={handleCreateQuotation}
            >
              <FileText className="size-4" />
              {createQuotationMutation.isPending
                ? 'Menyimpan...'
                : 'Simpan Draft'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
            <DialogTitle className="text-base font-semibold text-slate-900">
              Tolak quotation{' '}
              {confirmQuotation?.quotation.quotationCode ?? ''}?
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
              className="bg-rose-600 hover:bg-rose-700"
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
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <FileSignature className="size-4 text-indigo-600" />
              Buat Kontrak dari{' '}
              {contractQuotation?.quotationCode ?? 'Quotation'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Quotation akan ditandai WON dan kontrak diajukan ke Owner untuk
              disetujui.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2">
              <p className="text-xs font-semibold text-slate-900">
                {contractQuotation?.client.companyName}
              </p>
              <p className="text-[11px] text-slate-600">
                {contractQuotation?.title}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="contract-value"
                className="text-xs font-semibold"
              >
                Nilai Kontrak (Rp) <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="contract-value"
                type="number"
                min={0}
                step={1000}
                value={contractValue}
                onChange={(event) => setContractValue(event.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="contract-terms" className="text-xs font-semibold">
                Syarat &amp; Ketentuan
              </Label>
              <Textarea
                id="contract-terms"
                rows={5}
                value={termsAndCond}
                onChange={(event) => setTermsAndCond(event.target.value)}
              />
            </div>

            {contractError ? (
              <p className="text-[11px] font-semibold text-rose-600">
                {contractError}
              </p>
            ) : null}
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
              className="bg-indigo-600 hover:bg-indigo-700"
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
