import { CheckCircle2, FileSignature, Printer } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ContractA4 } from '@/components/print/contract-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  useApproveContract,
  useRejectContract,
} from '@/hooks/use-approval-center'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  CONTRACT_STATUS_BADGES,
  CONTRACT_STATUS_LABELS,
  RAB_CATEGORY_BADGES,
  RAB_CATEGORY_LABELS,
  SERVICE_TYPE_BADGES,
  SERVICE_TYPE_LABELS,
} from '@/lib/status'
import { cn } from '@/lib/utils'
import type { Contract } from '@/types/contracts'

function InfoItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase">
        {label}
      </span>
      <span className="text-xs font-semibold text-ink-primary">{children}</span>
    </div>
  )
}

export function ContractDetailPanel({
  contract,
  ownerName,
  onResolved,
}: {
  contract: Contract
  ownerName: string
  onResolved: () => void
}) {
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)

  const approveMutation = useApproveContract()
  const rejectMutation = useRejectContract()

  const canDecide = contract.status === 'PENDING_APPROVAL'

  const rabItems = useMemo(
    () =>
      [...(contract.quotation.items ?? [])].sort(
        (a, b) => a.sortOrder - b.sortOrder,
      ),
    [contract.quotation.items],
  )

  const rabSum = rabItems.reduce((sum, item) => sum + item.lineTotal, 0)
  const taxRate = contract.quotation.taxRate ?? 11
  const subtotal =
    contract.quotation.subtotal ??
    (rabItems.length > 0
      ? rabSum
      : Math.round(contract.totalValue / (1 + taxRate / 100)))
  const taxAmount =
    contract.quotation.taxAmount ??
    Math.max(contract.totalValue - subtotal, 0)

  const handleApprove = () => {
    approveMutation.mutate(contract.id, {
      onSuccess: () => {
        toast.success(`Kontrak ${contract.contractNumber} disetujui`)
        setApproveOpen(false)
        onResolved()
      },
      onError: (error) => toast.error(getApiErrorMessage(error)),
    })
  }

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError('Alasan penolakan wajib diisi.')
      return
    }
    setReasonError(null)
    rejectMutation.mutate(
      { id: contract.id, payload: { rejectionReason: reason.trim() } },
      {
        onSuccess: () => {
          toast.success(`Kontrak ${contract.contractNumber} ditolak`)
          setRejectOpen(false)
          setReason('')
          onResolved()
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5 lg:p-6">
        {/* Inspection Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/70 pb-4 pr-8 lg:pr-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-brand-cyan">
                {contract.contractNumber}
              </span>
              {contract.quotation.serviceType ? (
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                    SERVICE_TYPE_BADGES[contract.quotation.serviceType],
                  )}
                >
                  {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
                </span>
              ) : null}
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-[11px] font-bold',
                  CONTRACT_STATUS_BADGES[contract.status],
                )}
              >
                {CONTRACT_STATUS_LABELS[contract.status]}
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-ink-primary">
              {contract.client.companyName}
              {contract.quotation.title ? ` — ${contract.quotation.title}` : ''}
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Diajukan oleh{' '}
              <span className="font-semibold text-ink-primary">
                {contract.quotation.sales.fullName}
              </span>{' '}
              (Sales) • Ref:{' '}
              <span className="font-mono font-bold text-brand-cyan">
                {contract.quotation.quotationCode}
              </span>{' '}
              • {formatDateTime(contract.createdAt)}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 rounded-full bg-white/90 px-4 text-xs font-bold"
            onClick={() => setPrintOpen(true)}
          >
            <Printer className="size-3.5" />
            Cetak Preview A4
          </Button>
        </div>

        {/* Client & Metadata Strip */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 sm:grid-cols-2">
          <InfoItem label="Kontak Klien">
            {contract.client.contactPerson}
            <span className="block font-normal text-[11px] text-ink-muted">
              {contract.client.phone}
            </span>
          </InfoItem>
          <InfoItem label="Pengaju Sales">
            {contract.quotation.sales.fullName}
          </InfoItem>
          <InfoItem label="Alamat Klien">
            {contract.client.address ?? '-'}
          </InfoItem>
          <InfoItem label="Referensi Quotation">
            <span className="font-mono text-xs font-bold text-brand-cyan">
              {contract.quotation.quotationCode}
            </span>
          </InfoItem>
        </div>

        {/* Nested Glass RAB / BOQ Breakdown */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold tracking-wider text-ink-muted uppercase">
              Rincian RAB / BOQ Kontrak
            </h3>
            {rabItems.length > 0 ? (
              <span className="rounded-full bg-sky-100/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-sky-900 tabular-nums">
                {rabItems.length} item
              </span>
            ) : null}
          </div>

          {rabItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] font-bold text-ink-muted">
                    <th className="py-2 pr-2">Kategori</th>
                    <th className="py-2 px-2">Item Pekerjaan / Material</th>
                    <th className="py-2 px-2 text-right">Qty</th>
                    <th className="py-2 pl-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rabItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-2 align-top">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap',
                            RAB_CATEGORY_BADGES[item.category],
                          )}
                        >
                          {RAB_CATEGORY_LABELS[item.category]}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 align-top">
                        <p className="font-semibold text-ink-primary">
                          {item.description}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] tabular-nums text-ink-muted">
                          @ {formatCurrency(item.unitPrice)} / {item.unit}
                        </p>
                      </td>
                      <td className="py-2.5 px-2 text-right align-top font-mono whitespace-nowrap tabular-nums text-ink-secondary">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-2.5 pl-2 text-right align-top font-mono font-bold whitespace-nowrap tabular-nums text-ink-primary">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-ink-muted">
              Quotation ini tidak memiliki rincian baris RAB; nilai kontrak
              mengacu pada lingkup pekerjaan di bawah.
            </p>
          )}

          <div className="flex flex-col items-end gap-1.5 border-t border-slate-200/80 pt-3 text-xs">
            <div className="flex items-center gap-6">
              <span className="text-ink-secondary">Subtotal (DPP)</span>
              <span className="w-36 text-right font-mono font-bold tabular-nums text-ink-primary">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-ink-secondary">PPN {taxRate}%</span>
              <span className="w-36 text-right font-mono font-bold tabular-nums text-ink-primary">
                {formatCurrency(taxAmount)}
              </span>
            </div>
            <div className="flex items-center gap-6 pt-1">
              <span className="font-bold text-ink-primary">
                Grand Total Kontrak
              </span>
              <span className="w-36 text-right font-mono text-base font-extrabold tabular-nums text-brand-cyan">
                {formatCurrency(contract.totalValue)}
              </span>
            </div>
            {contract.quotation.totalAmount !== contract.totalValue ? (
              <p className="mt-0.5 text-[11px] font-medium text-brand-cyan">
                Quotation awal:{' '}
                <span className="font-mono font-bold tabular-nums">
                  {formatCurrency(contract.quotation.totalAmount)}
                </span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Scope & Terms Summary */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-ink-primary">
              Lingkup Pekerjaan
            </span>
            <p className="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
              {contract.quotation.scopeOfWork}
            </p>
          </div>
          <div className="border-t border-slate-200/70 pt-3 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-primary">
                Ringkasan Klausul MEP/HVAC &amp; Syarat Ketentuan
              </span>
            </div>
            <p className="whitespace-pre-line text-xs leading-relaxed text-ink-secondary">
              {contract.termsAndCond}
            </p>
          </div>
        </div>

        {contract.rejectionReason ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs text-rose-800">
            <span className="font-bold">Alasan penolakan: </span>
            {contract.rejectionReason}
          </div>
        ) : null}
      </div>

      {/* Sticky Decision Footer */}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-slate-200/70 bg-white/75 px-5 py-4 backdrop-blur-md lg:px-6">
        {canDecide ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-full border-rose-300 bg-white px-5 text-xs font-bold text-rose-800 hover:border-rose-400 hover:bg-rose-50 hover:text-rose-900"
              onClick={() => {
                setReason('')
                setReasonError(null)
                setRejectOpen(true)
              }}
            >
              Tolak dengan Alasan
            </Button>
            <Button
              type="button"
              className="brand-grad shadow-cta h-10 gap-1.5 rounded-full px-6 text-xs font-bold text-white"
              onClick={() => setApproveOpen(true)}
            >
              <CheckCircle2 className="size-4" />
              Setujui Kontrak
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-1.5 rounded-full bg-white px-5 text-xs font-bold"
            onClick={() => setPrintOpen(true)}
          >
            <Printer className="size-4" />
            Print Kontrak A4
          </Button>
        )}
      </div>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <FileSignature className="size-4 text-brand-cyan" />
              Setujui kontrak {contract.contractNumber}?
            </DialogTitle>
            <DialogDescription className="text-xs">
              Kontrak akan berstatus APPROVED dan tercatat pada Audit Trail.
              Pastikan nilai serta lingkup pekerjaan sudah sesuai.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApproveOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="brand-grad shadow-cta text-white"
              disabled={approveMutation.isPending}
              onClick={handleApprove}
            >
              {approveMutation.isPending ? 'Menyetujui...' : 'Setujui Kontrak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              Tolak kontrak {contract.contractNumber}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Alasan penolakan wajib diisi agar Sales dapat memperbaiki
              penawaran.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-reason" className="text-xs font-bold">
              Alasan Penolakan <span className="text-sem-danger">*</span>
            </Label>
            <Textarea
              id="reject-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                if (event.target.value.trim()) {
                  setReasonError(null)
                }
              }}
              placeholder="Contoh: Nilai kontrak belum sesuai kesepakatan dengan klien."
              rows={3}
            />
            {reasonError ? (
              <p className="text-[11px] font-semibold text-sem-danger">
                {reasonError}
              </p>
            ) : null}
          </div>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              className="bg-sem-danger text-white hover:bg-rose-700"
              disabled={rejectMutation.isPending}
              onClick={handleReject}
            >
              {rejectMutation.isPending ? 'Menolak...' : 'Konfirmasi Tolak'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PrintDocumentDialog
        open={printOpen}
        onOpenChange={setPrintOpen}
        title="Pratinjau Cetak Kontrak (A4)"
        documentCode={`${contract.contractNumber} • ${contract.client.companyName}`}
      >
        <ContractA4 contract={contract} ownerName={ownerName} />
      </PrintDocumentDialog>
    </div>
  )
}
