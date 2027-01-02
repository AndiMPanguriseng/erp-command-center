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
      <div className="bento-glass flex items-center justify-center gap-2.5 rounded-3xl py-24 text-ink-secondary">
        <Loader2 className="size-5 animate-spin text-brand-cyan" />
        <span className="text-sm font-semibold">
          Memuat detail quotation...
        </span>
      </div>
    )
  }

  if (quotationQuery.isError || !quotation) {
    return (
      <Card className="border-rose-200/90">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-sm font-bold text-ink-primary">
            Quotation tidak ditemukan
          </p>
          <p className="max-w-sm text-xs text-ink-secondary">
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
              className="gap-2"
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
      <header className="bento-glass flex flex-col gap-3 rounded-3xl p-5">
        <Link
          to="/sales/quotations"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-ink-secondary transition-colors hover:border-brand-cyan/40 hover:text-brand-cyan"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke Daftar Quotation
        </Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-cyan">
                {quotation.quotationCode}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  QUOTATION_STATUS_BADGES[quotation.status],
                )}
              >
                {QUOTATION_STATUS_LABELS[quotation.status]}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  SERVICE_TYPE_BADGES[quotation.serviceType],
                )}
              >
                {SERVICE_TYPE_LABELS[quotation.serviceType]}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
              {quotation.title}
            </h1>
            <p className="text-xs font-medium text-ink-muted">
              Dibuat {formatDateTime(quotation.createdAt)} • Diperbarui{' '}
              {formatDateTime(quotation.updatedAt)}
            </p>
          </div>
          {quotation.status === 'WON' && quotation.contract ? (
            <Button
              type="button"
              className="w-fit shrink-0 gap-2"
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

      <Card className="py-0">
        <CardContent className="flex flex-col gap-3.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              Progres Alur Deal
            </span>
            {quotation.contract ? (
              <span className="font-mono text-xs font-bold text-brand-cyan">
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
            <div className="flex flex-col gap-3 rounded-2xl border border-sky-200/90 bg-sky-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5 text-xs">
                <span className="font-bold text-sky-950">
                  Quotation sudah Deal Won — lanjutkan di Alur Kontrak
                </span>
                <span className="text-sky-900/90">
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
                  className="gap-1.5"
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
                    className="gap-1.5"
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="size-4 text-brand-cyan" />
                Detail Penawaran
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="rounded-2xl border border-sky-200/90 bg-sky-50/85 px-4 py-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-sky-900 uppercase">
                      Grand Total Penawaran
                    </p>
                    <p className="mt-0.5 font-mono text-2xl font-extrabold text-brand-cyan tabular-nums">
                      {formatCurrency(quotation.totalAmount)}
                    </p>
                  </div>
                  <div className="flex flex-col text-right font-mono text-xs font-semibold text-sky-900/90 tabular-nums">
                    <span>Subtotal: {formatCurrency(subtotalValue)}</span>
                    <span>
                      PPN ({taxRate}%): {formatCurrency(taxAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  Lingkup Pekerjaan
                </p>
                <p className="rounded-2xl border border-slate-200/70 bg-white/75 p-3.5 whitespace-pre-line text-sm leading-relaxed text-ink-primary">
                  {quotation.scopeOfWork}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand-cyan" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Berlaku Sampai
                    </span>
                    <span className="font-mono text-sm font-bold text-ink-primary">
                      {formatDate(quotation.validUntil)}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-brand-cyan" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                      Sales Pengaju
                    </span>
                    <span className="text-sm font-bold text-ink-primary">
                      {quotation.sales.fullName}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {quotation.sales.email}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="py-0">
            <CardHeader className="border-b border-slate-200/70 p-5">
              <CardTitle className="flex items-center gap-2">
                <Layers className="size-4 text-brand-cyan" />
                Rincian Item RAB / BOQ ({rabItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col p-0">
              {rabItems.length === 0 ? (
                <p className="px-5 py-6 text-xs text-ink-muted">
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
                          <TableCell className="font-mono text-xs font-semibold text-ink-muted">
                            {idx + 1}
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap',
                                RAB_CATEGORY_BADGES[item.category],
                              )}
                            >
                              {RAB_CATEGORY_LABELS[item.category]}
                            </span>
                          </TableCell>
                          <TableCell className="min-w-[180px] whitespace-normal text-xs font-semibold text-ink-primary">
                            {item.description}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold whitespace-nowrap text-ink-primary tabular-nums">
                            {item.quantity} {item.unit}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs whitespace-nowrap text-ink-secondary tabular-nums">
                            {formatCurrency(item.unitPrice)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold whitespace-nowrap text-ink-primary tabular-nums">
                            {formatCurrency(item.lineTotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="flex flex-col items-end gap-1.5 border-t border-slate-200/70 bg-white/60 px-5 py-4 text-xs">
                <div className="flex w-full max-w-xs items-center justify-between">
                  <span className="font-medium text-ink-secondary">
                    Subtotal (DPP)
                  </span>
                  <span className="font-mono font-bold text-ink-primary tabular-nums">
                    {formatCurrency(subtotalValue)}
                  </span>
                </div>
                <div className="flex w-full max-w-xs items-center justify-between">
                  <span className="font-medium text-ink-secondary">
                    PPN ({taxRate}%)
                  </span>
                  <span className="font-mono font-bold text-ink-primary tabular-nums">
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
                <div className="mt-1 flex w-full max-w-xs items-center justify-between border-t border-slate-200/80 pt-2 text-sm">
                  <span className="font-extrabold text-ink-primary">
                    Grand Total
                  </span>
                  <span className="font-mono font-extrabold text-brand-cyan tabular-nums">
                    {formatCurrency(quotation.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="size-4 text-brand-cyan" />
                Klien
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-ink-primary">
                  {quotation.client.companyName}
                </span>
                <span className="shrink-0 rounded-full border border-slate-200/90 bg-white/85 px-2.5 py-0.5 text-[10px] font-bold text-ink-secondary">
                  {CLIENT_TYPE_LABELS[quotation.client.type]}
                </span>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 text-xs text-ink-secondary">
                <span className="font-semibold text-ink-primary">
                  PIC: {quotation.client.contactPerson}
                </span>
                <span className="font-mono">
                  Telepon: {quotation.client.phone}
                </span>
                {quotation.client.email ? (
                  <span>Email: {quotation.client.email}</span>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kontrak Terkait</CardTitle>
            </CardHeader>
            <CardContent>
              {quotation.contract ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/85 p-3">
                    <span className="font-mono text-xs font-bold text-brand-cyan">
                      {quotation.contract.contractNumber}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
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
                <p className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-3.5 text-xs text-ink-muted">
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
