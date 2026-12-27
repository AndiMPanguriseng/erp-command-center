import { FileSignature, Printer } from 'lucide-react'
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
      <span className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
        {label}
      </span>
      <span className="text-sm text-slate-700">{children}</span>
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-semibold text-sky-700">
                {contract.contractNumber}
              </span>
              {contract.quotation.serviceType ? (
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    SERVICE_TYPE_BADGES[contract.quotation.serviceType],
                  )}
                >
                  {SERVICE_TYPE_LABELS[contract.quotation.serviceType]}
                </span>
              ) : null}
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {contract.client.companyName}
            </h2>
            <span className="text-xs text-slate-500">
              Diajukan {formatDateTime(contract.createdAt)}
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

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <InfoItem label="Kontak Klien">
            {contract.client.contactPerson}
            <span className="block text-[11px] text-slate-500">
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
            <span className="font-mono text-xs font-semibold text-sky-700">
              {contract.quotation.quotationCode}
            </span>
          </InfoItem>
        </div>

        <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2.5">
          <p className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
            Total Nilai Kontrak
          </p>
          <p className="text-lg font-bold tabular-nums text-sky-800">
            {formatCurrency(contract.totalValue)}
          </p>
          <div className="mt-1.5 flex flex-col gap-0.5 border-t border-sky-200/70 pt-1.5 text-[11px] text-slate-600">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span className="font-semibold tabular-nums text-slate-800">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>PPN ({taxRate}%)</span>
              <span className="font-semibold tabular-nums text-slate-800">
                {formatCurrency(taxAmount)}
              </span>
            </div>
          </div>
          {contract.quotation.totalAmount !== contract.totalValue ? (
            <p className="mt-1 text-[11px] text-sky-700">
              Quotation awal: {formatCurrency(contract.quotation.totalAmount)}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
              Rincian RAB / BOQ
            </p>
            {rabItems.length > 0 ? (
              <span className="text-[10px] font-semibold tabular-nums text-slate-500">
                {rabItems.length} item
              </span>
            ) : null}
          </div>

          {rabItems.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="bg-slate-50 text-[10px] font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-2.5 py-2">Uraian</th>
                    <th className="px-2 py-2 text-right">Vol</th>
                    <th className="px-2.5 py-2 text-right">Jumlah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rabItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-2.5 py-2 align-top">
                        <span
                          className={cn(
                            'mb-0.5 inline-flex rounded border px-1.5 py-0.5 text-[9px] font-semibold',
                            RAB_CATEGORY_BADGES[item.category],
                          )}
                        >
                          {RAB_CATEGORY_LABELS[item.category]}
                        </span>
                        <p className="font-medium text-slate-800">
                          {item.description}
                        </p>
                        <p className="text-[10px] tabular-nums text-slate-500">
                          @ {formatCurrency(item.unitPrice)} / {item.unit}
                        </p>
                      </td>
                      <td className="px-2 py-2 text-right align-top whitespace-nowrap tabular-nums text-slate-600">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-2.5 py-2 text-right align-top font-semibold whitespace-nowrap tabular-nums text-slate-900">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50/80 text-[11px]">
                  <tr>
                    <td colSpan={2} className="px-2.5 py-1.5 text-right text-slate-500">
                      Subtotal
                    </td>
                    <td className="px-2.5 py-1.5 text-right font-semibold tabular-nums text-slate-800">
                      {formatCurrency(subtotal)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={2} className="px-2.5 py-1 text-right text-slate-500">
                      PPN ({taxRate}%)
                    </td>
                    <td className="px-2.5 py-1 text-right font-semibold tabular-nums text-slate-800">
                      {formatCurrency(taxAmount)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200 font-bold">
                    <td colSpan={2} className="px-2.5 py-2 text-right text-slate-800">
                      Total
                    </td>
                    <td className="px-2.5 py-2 text-right tabular-nums text-sky-800">
                      {formatCurrency(contract.totalValue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-500">
              Quotation ini tidak memiliki rincian baris RAB; nilai kontrak
              mengacu pada lingkup pekerjaan di bawah.
            </p>
          )}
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

        {contract.rejectionReason ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <span className="font-semibold">Alasan penolakan: </span>
            {contract.rejectionReason}
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white p-3 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="gap-2 sm:flex-1"
          onClick={() => setPrintOpen(true)}
        >
          <Printer className="size-4" />
          Print Kontrak
        </Button>
        {canDecide ? (
          <>
            <Button
              type="button"
              variant="outline"
              className="gap-2 border-rose-200 text-rose-600 hover:bg-rose-50 sm:flex-1"
              onClick={() => {
                setReason('')
                setReasonError(null)
                setRejectOpen(true)
              }}
            >
              Tolak
            </Button>
            <Button
              type="button"
              className="gap-2 bg-sky-700 text-white hover:bg-sky-800 sm:flex-1"
              onClick={() => setApproveOpen(true)}
            >
              <FileSignature className="size-4" />
              Setujui
            </Button>
          </>
        ) : null}
      </div>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">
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
              className="bg-sky-700 text-white hover:bg-sky-800"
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
            <DialogTitle className="text-base font-semibold text-slate-900">
              Tolak kontrak {contract.contractNumber}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Alasan penolakan wajib diisi agar Sales dapat memperbaiki
              penawaran.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-reason" className="text-xs font-semibold">
              Alasan Penolakan <span className="text-rose-600">*</span>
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
              <p className="text-[11px] font-semibold text-rose-600">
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
              className="bg-rose-600 text-white hover:bg-rose-700"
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
