import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  FileSignature,
  FileText,
  Layers,
  Loader2,
  RefreshCw,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DealWorkflowStepper } from '@/components/common/deal-workflow-stepper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useProjects } from '@/hooks/use-approval-center'
import { useQuotation } from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import {
  CLIENT_TYPE_LABELS,
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  QUOTATION_STATUS_BADGES,
  QUOTATION_STATUS_LABELS,
  RAB_CATEGORY_BADGES,
  RAB_CATEGORY_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'

export function QuotationDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const quotationQuery = useQuotation(id ?? null)
  const projectsQuery = useProjects()
  const quotation = quotationQuery.data
  const projects = projectsQuery.data ?? []
  const relatedProject = quotation?.contract
    ? (projects.find(
        (project) => project.contractId === quotation.contract?.id,
      ) ?? null)
    : null

  if (quotationQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Memuat detail quotation...</span>
      </div>
    )
  }

  if (quotationQuery.isError || !quotation) {
    return (
      <Card className="border border-rose-200 bg-white">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Quotation tidak ditemukan
          </p>
          <p className="max-w-sm text-xs text-slate-500">
            {getApiErrorMessage(
              quotationQuery.error,
              'Data quotation tidak tersedia atau Anda tidak memiliki akses.',
            )}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => void quotationQuery.refetch()}
            >
              <RefreshCw className="size-3.5" />
              Coba Lagi
            </Button>
            <Button
              type="button"
              className="gap-2 bg-sky-700 text-white hover:bg-sky-800"
              onClick={() => navigate('/sales/quotations')}
            >
              <ArrowLeft className="size-3.5" />
              Kembali ke Quotation
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const rabItems = quotation.items ?? []
  const subtotalValue =
    quotation.subtotal > 0 ? quotation.subtotal : quotation.totalAmount
  const taxRate = quotation.taxRate ?? 0
  const taxAmount = quotation.taxAmount ?? 0

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link
          to="/sales/quotations"
          className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-700"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Daftar Quotation
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-sky-700">
                {quotation.quotationCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  QUOTATION_STATUS_BADGES[quotation.status],
                )}
              >
                {QUOTATION_STATUS_LABELS[quotation.status]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                  SERVICE_TYPE_BADGES[quotation.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[quotation.serviceType]}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {quotation.title}
            </h1>
            <p className="text-sm text-slate-500">
              Dibuat {formatDateTime(quotation.createdAt)} • Diperbarui{' '}
              {formatDateTime(quotation.updatedAt)}
            </p>
          </div>
          {quotation.status === 'WON' && quotation.contract ? (
            <Button
              type="button"
              className="w-fit shrink-0 gap-2 bg-sky-700 text-white hover:bg-sky-800"
              render={
                <Link
                  to={`/sales/contracts?selected=${quotation.contract.id}`}
                />
              }
            >
              <FileSignature className="size-4" />
              Kelola Kontrak
              <ArrowRight className="size-4" />
            </Button>
          ) : null}
        </div>
      </header>

      <Card className="border border-slate-200 shadow-sm">
        <CardContent className="flex flex-col gap-3 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Progres Alur Deal
            </span>
            {quotation.contract ? (
              <span className="font-mono text-xs font-semibold text-sky-700">
                {quotation.contract.contractNumber}
              </span>
            ) : null}
          </div>
          <DealWorkflowStepper
            quotationStatus={quotation.status}
            contractStatus={quotation.contract?.status ?? null}
            projectStatus={relatedProject?.status ?? null}
          />
          {quotation.status === 'WON' && quotation.contract ? (
            <div className="flex flex-col gap-2 rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5 text-xs">
                <span className="font-semibold text-sky-900">
                  Quotation sudah Deal Won — lanjutkan di Alur Kontrak
                </span>
                <span className="text-sky-800">
                  Status kontrak saat ini:{' '}
                  <strong>
                    {CONTRACT_STATUS_LABELS[quotation.contract.status]}
                  </strong>
                  {quotation.contract.status === 'REJECTED'
                    ? ' — revisi dan ajukan ulang kontrak dari halaman Kontrak.'
                    : quotation.contract.status === 'APPROVED'
                      ? ' — cetak kontrak dan unggah bukti tanda tangan klien.'
                      : quotation.contract.status === 'SIGNED' &&
                          !relatedProject
                        ? ' — siap lanjut ke pengajuan SPK.'
                        : '.'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="gap-1.5 bg-sky-700 text-white hover:bg-sky-800"
                  render={
                    <Link
                      to={`/sales/contracts?selected=${quotation.contract.id}`}
                    />
                  }
                >
                  <FileSignature className="size-3.5" />
                  Buka Alur Kontrak
                </Button>
                {quotation.contract.status === 'SIGNED' && !relatedProject ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="gap-1.5 border-sky-300 bg-white text-sky-800 hover:bg-sky-50"
                    render={
                      <Link
                        to={`/sales/projects?contractId=${quotation.contract.id}`}
                      />
                    }
                  >
                    Ajukan SPK Sekarang
                    <ArrowRight className="size-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Card className="border border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <FileText className="size-4 text-sky-700" />
                Detail Penawaran
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                      Grand Total Penawaran
                    </p>
                    <p className="text-2xl font-bold tabular-nums text-sky-900">
                      {formatCurrency(quotation.totalAmount)}
                    </p>
                  </div>
                  <div className="flex flex-col text-right text-xs text-sky-900/80 tabular-nums">
                    <span>Subtotal: {formatCurrency(subtotalValue)}</span>
                    <span>
                      PPN ({taxRate}%): {formatCurrency(taxAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                  Lingkup Pekerjaan
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {quotation.scopeOfWork}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-sky-700" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Berlaku Sampai
                    </span>
                    <span className="text-sm text-slate-700">
                      {formatDate(quotation.validUntil)}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-3">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-sky-700" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
                      Sales Pengaju
                    </span>
                    <span className="text-sm text-slate-700">
                      {quotation.sales.fullName}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {quotation.sales.email}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Layers className="size-4 text-sky-700" />
                Rincian Item RAB / BOQ ({rabItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 p-0">
              {rabItems.length === 0 ? (
                <p className="px-6 pb-5 text-xs text-slate-500">
                  Penawaran ini menggunakan nilai lump-sum tanpa rincian baris
                  item RAB.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-10">#</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Deskripsi</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">
                          Harga Satuan
                        </TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rabItems.map((item, idx) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono text-xs text-slate-500">
                            {idx + 1}
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap',
                                RAB_CATEGORY_BADGES[item.category],
                              )}
                            >
                              {RAB_CATEGORY_LABELS[item.category]}
                            </span>
                          </TableCell>
                          <TableCell className="min-w-[180px] text-xs text-slate-700">
                            {item.description}
                          </TableCell>
                          <TableCell className="text-right text-xs whitespace-nowrap tabular-nums text-slate-700">
                            {item.quantity} {item.unit}
                          </TableCell>
                          <TableCell className="text-right text-xs whitespace-nowrap tabular-nums text-slate-600">
                            {formatCurrency(item.unitPrice)}
                          </TableCell>
                          <TableCell className="text-right text-xs font-semibold whitespace-nowrap tabular-nums text-slate-900">
                            {formatCurrency(item.lineTotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="flex flex-col items-end gap-1 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs">
                <div className="flex w-full max-w-xs items-center justify-between">
                  <span className="text-slate-500">Subtotal (DPP)</span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatCurrency(subtotalValue)}
                  </span>
                </div>
                <div className="flex w-full max-w-xs items-center justify-between">
                  <span className="text-slate-500">PPN ({taxRate}%)</span>
                  <span className="font-semibold tabular-nums text-slate-800">
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
                <div className="mt-1 flex w-full max-w-xs items-center justify-between border-t border-slate-200 pt-1.5 text-sm">
                  <span className="font-semibold text-slate-900">
                    Grand Total
                  </span>
                  <span className="font-bold tabular-nums text-sky-800">
                    {formatCurrency(quotation.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="border border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Building2 className="size-4 text-sky-700" />
                Klien
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {quotation.client.companyName}
                </span>
                <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {CLIENT_TYPE_LABELS[quotation.client.type]}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 text-xs text-slate-600">
                <span>PIC: {quotation.client.contactPerson}</span>
                <span>Telepon: {quotation.client.phone}</span>
                {quotation.client.email ? (
                  <span>Email: {quotation.client.email}</span>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-slate-900">
                Kontrak Terkait
              </CardTitle>
            </CardHeader>
            <CardContent>
              {quotation.contract ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-sky-700">
                      {quotation.contract.contractNumber}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                        CONTRACT_STATUS_BADGES[quotation.contract.status],
                      )}
                    >
                      {CONTRACT_STATUS_LABELS[quotation.contract.status]}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-fit gap-2"
                    render={
                      <Link
                        to={`/sales/contracts?selected=${quotation.contract.id}`}
                      />
                    }
                  >
                    <FileSignature className="size-3.5" />
                    Buka Detail Kontrak
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Belum ada kontrak. Konversi quotation dari halaman daftar
                  quotation untuk membuat kontrak.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
