import {
  ArrowRight,
  CircleAlert,
  ExternalLink,
  FileSignature,
  Layers,
  Loader2,
  Printer,
  RotateCcw,
  Send,
  UploadCloud,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { DealWorkflowStepper } from '@/components/common/deal-workflow-stepper'
import { CurrencyInput } from '@/components/forms/currency-input'
import { FieldError } from '@/components/forms/field-error'
import { ContractA4 } from '@/components/print/contract-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  useResubmitContract,
  useUploadSignedContract,
} from '@/hooks/use-sales'
import { getApiErrorMessage } from '@/lib/api'
import {
  loadAttachmentObjectUrl,
  openAttachment,
  type AttachmentPreview,
} from '@/lib/attachments'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import { isStoragePath } from '@/lib/storage-path'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  PROJECT_STATUS_BADGES,
  PROJECT_STATUS_LABELS,
  RAB_CATEGORY_BADGES,
  RAB_CATEGORY_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'

interface ResubmitErrors {
  totalValue?: string
  termsAndCond?: string
  submit?: string
}

export function ContractSalesDetail({
  contract,
  projects,
}: {
  contract: Contract
  projects: ProjectSummary[]
}) {
  const [printOpen, setPrintOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<AttachmentPreview | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [resubmitOpen, setResubmitOpen] = useState(false)
  const [reviseTotalValue, setReviseTotalValue] = useState<number | null>(
    contract.totalValue,
  )
  const [reviseTerms, setReviseTerms] = useState(contract.termsAndCond)
  const [resubmitErrors, setResubmitErrors] = useState<ResubmitErrors>({})
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const uploadMutation = useUploadSignedContract()
  const resubmitMutation = useResubmitContract()
  const relatedProject =
    projects.find((project) => project.contractId === contract.id) ?? null
  const ownerName = contract.approvedBy?.fullName ?? 'Owner'
  const isRejected = contract.status === 'REJECTED'

  const rabItems = contract.quotation.items ?? []
  const quotationSubtotal =
    contract.quotation.subtotal !== undefined && contract.quotation.subtotal > 0
      ? contract.quotation.subtotal
      : contract.quotation.totalAmount
  const quotationTaxRate = contract.quotation.taxRate ?? 0
  const quotationTaxAmount = contract.quotation.taxAmount ?? 0

  const openResubmitDialog = () => {
    setReviseTotalValue(contract.totalValue)
    setReviseTerms(contract.termsAndCond)
    setResubmitErrors({})
    setResubmitOpen(true)
  }

  const handleResubmitContract = () => {
    const nextErrors: ResubmitErrors = {}
    if (
      reviseTotalValue === null ||
      !Number.isFinite(reviseTotalValue) ||
      reviseTotalValue < 1
    ) {
      nextErrors.totalValue = 'Nilai kontrak wajib diisi dan lebih dari Rp 0.'
    }
    const trimmedTerms = reviseTerms.trim()
    if (trimmedTerms.length < 5) {
      nextErrors.termsAndCond = 'Syarat & ketentuan minimal 5 karakter.'
    } else if (trimmedTerms.length > 5000) {
      nextErrors.termsAndCond = 'Syarat & ketentuan maksimal 5.000 karakter.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setResubmitErrors(nextErrors)
      return
    }

    setResubmitErrors({})
    resubmitMutation.mutate(
      {
        id: contract.id,
        payload: {
          totalValue: reviseTotalValue ?? undefined,
          termsAndCond: trimmedTerms,
        },
      },
      {
        onSuccess: (updated) => {
          toast.success(
            `Kontrak ${updated.contractNumber} diajukan ulang ke Owner`,
          )
          setResubmitOpen(false)
        },
        onError: (error) => {
          const message = getApiErrorMessage(
            error,
            'Gagal mengajukan ulang kontrak.',
          )
          setResubmitErrors({ submit: message })
          toast.error(message)
        },
      },
    )
  }

  const handleUploadSigned = async () => {
    if (!selectedFile) {
      setUploadError('Pilih file PDF atau foto kontrak bertanda tangan dulu.')
      return
    }
    setUploadError(null)
    setUploading(true)
    try {
      const signedDocUrl = await uploadToBucket('contracts', selectedFile)
      await uploadMutation.mutateAsync({
        id: contract.id,
        payload: { signedDocUrl },
      })
      toast.success(
        `Kontrak ${contract.contractNumber} ditandai ${CONTRACT_STATUS_LABELS.SIGNED}`,
      )
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : getApiErrorMessage(
              error,
              'Gagal mengunggah dokumen bertanda tangan.',
            )
      setUploadError(message)
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  const busy = uploading || uploadMutation.isPending

  const handlePreviewSigned = async () => {
    if (!isStoragePath(contract.signedDocUrl)) {
      return
    }
    setPreviewLoading(true)
    try {
      const result = await loadAttachmentObjectUrl(contract.signedDocUrl)
      setPreview(result)
      setPreviewOpen(true)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Gagal membuka dokumen bertanda tangan',
      )
    } finally {
      setPreviewLoading(false)
    }
  }

  const closePreview = () => {
    setPreviewOpen(false)
    setPreview((current) => {
      if (current) {
        URL.revokeObjectURL(current.objectUrl)
      }
      return null
    })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-bold text-brand-cyan">
                {contract.contractNumber}
              </span>
              {contract.quotation.serviceType ? (
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                    SERVICE_TYPE_BADGES[contract.quotation.serviceType],
                  )}
                >
                  {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
                </span>
              ) : null}
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-ink-primary">
              {contract.client.companyName}
            </h2>
            <span className="text-xs text-ink-muted">
              Ref:{' '}
              <span className="font-mono font-semibold text-ink-secondary">
                {contract.quotation.quotationCode}
              </span>{' '}
              • {formatDateTime(contract.createdAt)}
            </span>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
              CONTRACT_STATUS_BADGES[contract.status],
            )}
          >
            {CONTRACT_STATUS_LABELS[contract.status]}
          </span>
        </div>

        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Alur Kerja Deal
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="gap-1.5"
              onClick={() => setPrintOpen(true)}
            >
              <Printer className="size-3" />
              Cetak PDF Kontrak A4
            </Button>
          </div>
          <DealWorkflowStepper
            quotationStatus={contract.quotation.status}
            contractStatus={contract.status}
            projectStatus={relatedProject?.status ?? null}
            compact
          />
        </div>

        {isRejected ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200/90 bg-rose-50/90 p-4 text-xs text-rose-800">
            <div className="flex items-start gap-2.5">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-sem-danger" />
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-rose-900">
                  Kontrak Ditolak oleh Owner — Perlu Revisi
                </span>
                {contract.rejectionReason ? (
                  <span className="leading-relaxed">
                    Alasan: &ldquo;{contract.rejectionReason}&rdquo;
                  </span>
                ) : (
                  <span>
                    Silakan perbaiki nilai atau syarat kontrak lalu ajukan
                    ulang.
                  </span>
                )}
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="w-full gap-1.5 bg-sem-danger text-white hover:bg-rose-700"
              onClick={openResubmitDialog}
            >
              <RotateCcw className="size-3.5" />
              Revisi &amp; Ajukan Ulang
            </Button>
          </div>
        ) : null}

        {contract.status === 'PENDING_APPROVAL' ? (
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/90 px-3.5 py-2.5 text-xs font-medium text-amber-900">
            Kontrak sedang menunggu persetujuan Owner di Approval Center.
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              PIC Klien
            </span>
            <span className="text-xs font-bold text-ink-primary">
              {contract.client.contactPerson}
            </span>
            <span className="font-mono text-[11px] text-ink-secondary">
              {contract.client.phone}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Pengaju Sales
            </span>
            <span className="text-xs font-bold text-ink-primary">
              {contract.quotation.sales.fullName}
            </span>
            <span className="font-mono text-[11px] text-ink-secondary">
              {formatDate(contract.createdAt)}
            </span>
          </div>
          <div className="col-span-2 flex flex-col gap-0.5 border-t border-slate-100 pt-2">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Alamat Klien
            </span>
            <span className="text-xs text-ink-secondary">
              {contract.client.address ?? '-'}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-200/90 bg-sky-50/85 p-4">
          <p className="text-[10px] font-bold tracking-wider text-sky-900 uppercase">
            Nilai Kontrak Disepakati
          </p>
          <p className="mt-0.5 font-mono text-xl font-extrabold text-brand-cyan tabular-nums">
            {formatCurrency(contract.totalValue)}
          </p>
          <p className="mt-0.5 text-xs font-medium text-sky-900/80">
            {contract.quotation.title}
          </p>
        </div>

        {/* Rincian RAB / PPN dari Quotation */}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              <Layers className="size-3.5 text-brand-cyan" />
              Rincian RAB &amp; PPN ({rabItems.length} item)
            </span>
            {quotationTaxRate > 0 ? (
              <span className="rounded-full border border-sky-200 bg-sky-100/90 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                PPN {quotationTaxRate}%
              </span>
            ) : null}
          </div>

          {rabItems.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-slate-200/70 bg-white">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-50/90 text-[10px] text-ink-muted uppercase">
                  <tr>
                    <th className="px-2.5 py-2 font-bold">Item</th>
                    <th className="px-2.5 py-2 text-right font-bold">Qty</th>
                    <th className="px-2.5 py-2 text-right font-bold">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rabItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-2.5 py-2 align-top">
                        <span
                          className={cn(
                            'mr-1.5 inline-block rounded-full border px-1.5 py-0.5 text-[9px] font-bold',
                            RAB_CATEGORY_BADGES[item.category],
                          )}
                        >
                          {RAB_CATEGORY_LABELS[item.category]}
                        </span>
                        <span className="font-medium text-ink-primary">
                          {item.description}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono whitespace-nowrap align-top text-ink-secondary tabular-nums">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-2.5 py-2 text-right font-mono font-bold whitespace-nowrap align-top text-ink-primary tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-[11px] text-ink-muted">
              Menggunakan nilai penawaran lump-sum tanpa rincian baris RAB.
            </p>
          )}

          <div className="flex flex-col gap-1 border-t border-slate-200/70 pt-2.5 text-[11px]">
            <div className="flex items-center justify-between text-ink-secondary">
              <span>Subtotal Penawaran (DPP)</span>
              <span className="font-mono font-bold text-ink-primary tabular-nums">
                {formatCurrency(quotationSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-ink-secondary">
              <span>PPN ({quotationTaxRate}%)</span>
              <span className="font-mono font-bold text-ink-primary tabular-nums">
                {formatCurrency(quotationTaxAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-1.5 text-xs font-extrabold text-brand-cyan">
              <span>Nilai Kontrak Disepakati</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(contract.totalValue)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
            Lingkup Pekerjaan
          </p>
          <p className="rounded-2xl border border-slate-200/70 bg-white/75 p-3.5 whitespace-pre-line text-xs leading-relaxed text-ink-primary">
            {contract.quotation.scopeOfWork}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
            Syarat &amp; Ketentuan
          </p>
          <p className="rounded-2xl border border-slate-200/70 bg-white/75 p-3.5 whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
            {contract.termsAndCond}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 text-center text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Pihak Pertama (Owner)
            </span>
            <span className="font-bold text-ink-primary">{ownerName}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
              Pihak Kedua (Klien)
            </span>
            <span className="font-bold text-ink-primary">
              {contract.client.contactPerson}
            </span>
          </div>
        </div>

        {contract.status === 'APPROVED' ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-sky-200/90 bg-sky-50/70 p-4">
            <div className="flex flex-col gap-0.5">
              <p className="flex items-center gap-1.5 text-sm font-bold text-ink-primary">
                <UploadCloud className="size-4 text-brand-cyan" />
                Unggah Bukti Tanda Tangan
              </p>
              <p className="text-[11px] text-ink-secondary">
                Setelah kontrak dicetak dan ditandatangani klien, unggah
                scan/foto dokumen bertanda tangan agar status berubah menjadi
                SIGNED dan pengajuan SPK otomatis terbuka.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,image/*"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null
                setSelectedFile(file)
                if (file) {
                  setUploadError(null)
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sky-300 bg-white/85 px-4 py-6 text-center transition-colors hover:border-brand-cyan hover:bg-white"
            >
              <UploadCloud className="size-7 text-brand-cyan" />
              <span className="text-xs font-bold text-sky-950">
                {selectedFile
                  ? selectedFile.name
                  : 'Unggah Bukti Kontrak Bertanda Tangan (PDF/JPG/PNG)'}
              </span>
              <span className="text-[11px] text-ink-muted">Maks. 10 MB</span>
            </button>

            <FieldError message={uploadError} />

            <Button
              type="button"
              className="h-11 w-full gap-2 font-bold"
              disabled={busy}
              onClick={() => void handleUploadSigned()}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileSignature className="size-4" />
              )}
              {busy ? 'Mengunggah...' : 'Konfirmasi & Tandai SIGNED'}
            </Button>
          </div>
        ) : null}

        {contract.status === 'SIGNED' ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 rounded-2xl border border-emerald-200/90 bg-emerald-50/85 p-3.5">
              <span className="text-xs font-bold text-emerald-900">
                Kontrak sudah ditandatangani klien.
              </span>
              {isStoragePath(contract.signedDocUrl) ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="gap-1.5"
                    disabled={previewLoading}
                    onClick={() => void handlePreviewSigned()}
                  >
                    {previewLoading ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <ExternalLink className="size-3" />
                    )}
                    Lihat dokumen bertanda tangan
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isStoragePath(contract.signedDocUrl)) {
                        return
                      }
                      openAttachment(contract.signedDocUrl).catch((error) =>
                        toast.error(
                          error instanceof Error
                            ? error.message
                            : 'Gagal mengunduh dokumen',
                        ),
                      )
                    }}
                    className="text-[11px] font-bold text-brand-cyan hover:underline"
                  >
                    Unduh dokumen
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-emerald-800">
                  Dokumen bertanda tangan belum diunggah. Data kontrak tetap
                  tersimpan, tetapi berkas scan belum tersedia.
                </p>
              )}
            </div>

            {relatedProject ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/90 p-3.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
                    SPK sudah diajukan
                  </span>
                  <span className="font-mono text-xs font-bold text-brand-cyan">
                    {relatedProject.projectCode}
                  </span>
                  <span className="text-[11px] text-ink-secondary">
                    {relatedProject.title}
                  </span>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                    PROJECT_STATUS_BADGES[relatedProject.status],
                  )}
                >
                  {PROJECT_STATUS_LABELS[relatedProject.status]}
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 rounded-2xl border border-sky-200/90 bg-sky-50/85 p-4">
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="font-bold text-sky-950">
                    Langkah Berikutnya: Pengajuan SPK
                  </span>
                  <span className="text-[11px] text-sky-900/90">
                    Kontrak sudah ditandatangani klien. Segera ajukan SPK ke
                    Owner agar proyek dapat dijadwalkan ke lapangan.
                  </span>
                </div>
                <Button
                  type="button"
                  className="h-10 w-full gap-2 font-bold"
                  render={
                    <Link to={`/sales/projects?contractId=${contract.id}`} />
                  }
                >
                  Ajukan SPK Sekarang
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <PrintDocumentDialog
        open={printOpen}
        onOpenChange={setPrintOpen}
        title="Pratinjau Cetak Kontrak (A4)"
        documentCode={`${contract.contractNumber} • ${contract.client.companyName}`}
      >
        <ContractA4 contract={contract} ownerName={ownerName} />
      </PrintDocumentDialog>

      <Dialog
        open={resubmitOpen}
        onOpenChange={(open) => {
          setResubmitOpen(open)
          if (!open) {
            setResubmitErrors({})
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="size-4 text-brand-cyan" />
              Revisi &amp; Ajukan Ulang Kontrak
            </DialogTitle>
            <DialogDescription className="text-xs">
              <span className="font-mono font-semibold">
                {contract.contractNumber}
              </span>{' '}
              • {contract.client.companyName}. Setelah dikirim, status kontrak
              kembali ke Menunggu Approval Owner.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            {contract.rejectionReason ? (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-800">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-sem-danger" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-bold">Alasan Penolakan Owner:</span>
                  <span>&ldquo;{contract.rejectionReason}&rdquo;</span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="resubmit-contract-value"
                className="text-xs font-bold text-ink-secondary"
              >
                Nilai Kontrak (Rp) <span className="text-sem-danger">*</span>
              </Label>
              <CurrencyInput
                id="resubmit-contract-value"
                value={reviseTotalValue}
                invalid={Boolean(resubmitErrors.totalValue)}
                describedBy={
                  resubmitErrors.totalValue
                    ? 'resubmit-contract-value-error'
                    : undefined
                }
                onValueChange={(nextValue) => {
                  setReviseTotalValue(nextValue)
                  if (resubmitErrors.totalValue) {
                    setResubmitErrors((prev) => ({
                      ...prev,
                      totalValue: undefined,
                    }))
                  }
                }}
              />
              <FieldError
                id="resubmit-contract-value-error"
                message={resubmitErrors.totalValue}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="resubmit-contract-terms"
                className="text-xs font-bold text-ink-secondary"
              >
                Syarat &amp; Ketentuan <span className="text-sem-danger">*</span>
              </Label>
              <Textarea
                id="resubmit-contract-terms"
                rows={5}
                value={reviseTerms}
                aria-invalid={Boolean(resubmitErrors.termsAndCond)}
                onChange={(event) => {
                  setReviseTerms(event.target.value)
                  if (resubmitErrors.termsAndCond) {
                    setResubmitErrors((prev) => ({
                      ...prev,
                      termsAndCond: undefined,
                    }))
                  }
                }}
                placeholder="Perbarui termin pembayaran, jadwal, atau ketentuan kontrak..."
                className="rounded-2xl bg-white/95"
              />
              <FieldError message={resubmitErrors.termsAndCond} />
            </div>

            <FieldError message={resubmitErrors.submit} />

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={resubmitMutation.isPending}
                onClick={() => setResubmitOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="button"
                className="gap-1.5"
                disabled={resubmitMutation.isPending}
                onClick={handleResubmitContract}
              >
                {resubmitMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                {resubmitMutation.isPending
                  ? 'Mengajukan Ulang...'
                  : 'Simpan & Ajukan Ulang'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={previewOpen}
        onOpenChange={(open) => {
          if (!open) {
            closePreview()
          }
        }}
      >
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              Dokumen Bertanda Tangan —{' '}
              <span className="font-mono">{contract.contractNumber}</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pratinjau diambil lewat tautan sementara. Tutup dialog untuk
              membuang berkas dari memori.
            </DialogDescription>
          </DialogHeader>
          {preview ? (
            preview.contentType.startsWith('image/') ? (
              <img
                src={preview.objectUrl}
                alt={`Dokumen bertanda tangan ${contract.contractNumber}`}
                className="max-h-[70vh] w-full rounded-2xl border border-slate-200 object-contain"
              />
            ) : (
              <iframe
                src={preview.objectUrl}
                title={`Dokumen bertanda tangan ${contract.contractNumber}`}
                className="h-[70vh] w-full rounded-2xl border border-slate-200"
              />
            )
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
