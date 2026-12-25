import {
  ArrowRight,
  CircleAlert,
  ExternalLink,
  FileSignature,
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
import { Input } from '@/components/ui/input'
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
} from '@/lib/status'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'
import type { ProjectSummary } from '@/types/projects'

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
  const [reviseTotalValue, setReviseTotalValue] = useState(
    String(contract.totalValue),
  )
  const [reviseTerms, setReviseTerms] = useState(contract.termsAndCond)
  const [resubmitError, setResubmitError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const uploadMutation = useUploadSignedContract()
  const resubmitMutation = useResubmitContract()
  const relatedProject =
    projects.find((project) => project.contractId === contract.id) ?? null
  const ownerName = contract.approvedBy?.fullName ?? 'Owner'
  const isRejected = contract.status === 'REJECTED'

  const openResubmitDialog = () => {
    setReviseTotalValue(String(contract.totalValue))
    setReviseTerms(contract.termsAndCond)
    setResubmitError(null)
    setResubmitOpen(true)
  }

  const handleResubmitContract = () => {
    const parsedValue = Number(reviseTotalValue)
    if (!Number.isFinite(parsedValue) || parsedValue < 1) {
      setResubmitError('Nilai kontrak harus lebih dari 0.')
      return
    }
    const trimmedTerms = reviseTerms.trim()
    if (trimmedTerms.length < 5) {
      setResubmitError('Syarat & ketentuan minimal 5 karakter.')
      return
    }
    if (trimmedTerms.length > 5000) {
      setResubmitError('Syarat & ketentuan maksimal 5.000 karakter.')
      return
    }

    setResubmitError(null)
    resubmitMutation.mutate(
      {
        id: contract.id,
        payload: {
          totalValue: parsedValue,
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
          setResubmitError(message)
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
          : getApiErrorMessage(error, 'Gagal mengunggah dokumen bertanda tangan.')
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold text-indigo-600">
              {contract.contractNumber}
            </span>
            <h2 className="text-base font-semibold text-slate-900">
              {contract.client.companyName}
            </h2>
            <span className="text-xs text-slate-500">
              Ref: {contract.quotation.quotationCode} •{' '}
              {formatDateTime(contract.createdAt)}
            </span>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              CONTRACT_STATUS_BADGES[contract.status],
            )}
          >
            {CONTRACT_STATUS_LABELS[contract.status]}
          </span>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              Alur Kerja Deal
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="gap-1.5 bg-white"
              onClick={() => setPrintOpen(true)}
            >
              <Printer className="size-3" />
              Cetak / Unduh PDF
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
          <div className="flex flex-col gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-3 text-xs text-rose-700">
            <div className="flex items-start gap-2">
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-rose-600" />
              <div className="flex flex-col gap-0.5">
                <span className="font-semibold text-rose-800">
                  Kontrak Ditolak oleh Owner — Perlu Revisi
                </span>
                {contract.rejectionReason ? (
                  <span className="leading-relaxed">
                    Alasan: &ldquo;{contract.rejectionReason}&rdquo;
                  </span>
                ) : (
                  <span>Silakan perbaiki nilai atau syarat kontrak lalu ajukan ulang.</span>
                )}
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              className="w-full gap-1.5 bg-rose-600 text-white hover:bg-rose-700"
              onClick={openResubmitDialog}
            >
              <RotateCcw className="size-3.5" />
              Revisi &amp; Ajukan Ulang
            </Button>
          </div>
        ) : null}

        {contract.status === 'PENDING_APPROVAL' ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Kontrak sedang menunggu persetujuan Owner di Approval Center.
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              PIC Klien
            </span>
            <span className="text-sm text-slate-700">
              {contract.client.contactPerson}
            </span>
            <span className="text-[11px] text-slate-500">
              {contract.client.phone}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              Pengaju Sales
            </span>
            <span className="text-sm text-slate-700">
              {contract.quotation.sales.fullName}
            </span>
            <span className="text-[11px] text-slate-500">
              {formatDate(contract.createdAt)}
            </span>
          </div>
          <div className="col-span-2 flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              Alamat Klien
            </span>
            <span className="text-xs text-slate-600">
              {contract.client.address ?? '-'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5">
          <p className="text-[10px] font-semibold tracking-wide text-indigo-500 uppercase">
            Nilai Kontrak
          </p>
          <p className="text-lg font-bold tabular-nums text-indigo-700">
            {formatCurrency(contract.totalValue)}
          </p>
          <p className="text-[11px] text-indigo-600">
            {contract.quotation.title}
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Lingkup Pekerjaan
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {contract.quotation.scopeOfWork}
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Syarat &amp; Ketentuan
          </p>
          <p className="whitespace-pre-line text-xs leading-relaxed text-slate-500">
            {contract.termsAndCond}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">
              Pihak Pertama (Owner)
            </span>
            <span className="font-semibold text-slate-900">{ownerName}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-500 uppercase">
              Pihak Kedua (Klien)
            </span>
            <span className="font-semibold text-slate-900">
              {contract.client.contactPerson}
            </span>
          </div>
        </div>

        {contract.status === 'APPROVED' ? (
          <div className="flex flex-col gap-3 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3">
            <div className="flex flex-col gap-0.5">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <UploadCloud className="size-4 text-indigo-600" />
                Unggah Bukti Tanda Tangan
              </p>
              <p className="text-[11px] text-slate-600">
                Setelah kontrak dicetak dan ditandatangani klien, unggah
                scan/foto dokumen bertanda tangan agar status berubah menjadi
                SIGNED.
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
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo-300 bg-white px-4 py-4 text-center transition-colors hover:border-indigo-500"
            >
              <UploadCloud className="size-5 text-indigo-500" />
              <span className="text-xs font-semibold text-slate-700">
                {selectedFile
                  ? selectedFile.name
                  : 'Pilih file PDF / JPG kontrak bertanda tangan'}
              </span>
              <span className="text-[10px] text-slate-500">Maks. 10 MB</span>
            </button>

            {uploadError ? (
              <p className="text-[11px] font-semibold text-rose-600">
                {uploadError}
              </p>
            ) : null}

            <Button
              type="button"
              className="gap-2 bg-indigo-600 hover:bg-indigo-700"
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
            <div className="flex flex-col gap-1 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <span className="text-xs font-semibold text-emerald-700">
                Kontrak sudah ditandatangani klien.
              </span>
              {isStoragePath(contract.signedDocUrl) ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    className="gap-1.5 bg-white"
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
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    Unduh dokumen
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-emerald-700">
                  Dokumen bertanda tangan belum diunggah. Data kontrak tetap
                  tersimpan, tetapi berkas scan belum tersedia.
                </p>
              )}
            </div>

            {relatedProject ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    SPK sudah diajukan
                  </span>
                  <span className="font-mono text-xs font-semibold text-indigo-600">
                    {relatedProject.projectCode}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {relatedProject.title}
                  </span>
                </div>
                <span
                  className={cn(
                    'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    PROJECT_STATUS_BADGES[relatedProject.status],
                  )}
                >
                  {PROJECT_STATUS_LABELS[relatedProject.status]}
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3">
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="font-semibold text-indigo-900">
                    Langkah Berikutnya: Pengajuan SPK
                  </span>
                  <span className="text-[11px] text-indigo-700">
                    Kontrak sudah ditandatangani klien. Segera ajukan SPK ke
                    Owner agar proyek dapat dijadwalkan ke lapangan.
                  </span>
                </div>
                <Button
                  type="button"
                  className="h-10 w-full gap-2 bg-indigo-600 font-semibold hover:bg-indigo-700"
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
            setResubmitError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <RotateCcw className="size-4 text-indigo-600" />
              Revisi &amp; Ajukan Ulang Kontrak
            </DialogTitle>
            <DialogDescription className="text-xs">
              {contract.contractNumber} • {contract.client.companyName}. Setelah
              dikirim, status kontrak kembali ke Menunggu Approval Owner.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            {contract.rejectionReason ? (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold">Alasan Penolakan Owner:</span>
                  <span>&ldquo;{contract.rejectionReason}&rdquo;</span>
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="resubmit-contract-value"
                className="text-xs font-semibold"
              >
                Nilai Kontrak (Rp) <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="resubmit-contract-value"
                type="number"
                min={1}
                step={1000}
                value={reviseTotalValue}
                onChange={(event) => setReviseTotalValue(event.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="resubmit-contract-terms"
                className="text-xs font-semibold"
              >
                Syarat &amp; Ketentuan <span className="text-rose-600">*</span>
              </Label>
              <Textarea
                id="resubmit-contract-terms"
                rows={5}
                value={reviseTerms}
                onChange={(event) => setReviseTerms(event.target.value)}
                placeholder="Perbarui termin pembayaran, jadwal, atau ketentuan kontrak..."
              />
            </div>

            {resubmitError ? (
              <p className="text-[11px] font-semibold text-rose-600">
                {resubmitError}
              </p>
            ) : null}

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
                className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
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
            <DialogTitle className="text-base font-semibold text-slate-900">
              Dokumen Bertanda Tangan — {contract.contractNumber}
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
                className="max-h-[70vh] w-full rounded-lg border border-slate-200 object-contain"
              />
            ) : (
              <iframe
                src={preview.objectUrl}
                title={`Dokumen bertanda tangan ${contract.contractNumber}`}
                className="h-[70vh] w-full rounded-lg border border-slate-200"
              />
            )
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
