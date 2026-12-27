import { AlertTriangle, CheckCircle2, ReceiptText, XCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { FullscreenPhotoViewer } from '@/components/common/fullscreen-photo-viewer'
import { BudgetAbsorptionBar } from '@/components/forms/budget-absorption-bar'
import { FieldError } from '@/components/forms/field-error'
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
import { useSignedAttachmentUrls } from '@/hooks/use-attachments'
import { useApproveExpense, useRejectExpense } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  getExpenseCategoryLabel,
  MEP_EXPENSE_CATEGORY_BADGES,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { cn } from '@/lib/utils'
import type { ExpenseSummary } from '@/types/expenses'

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

export function ExpenseDetailPanel({
  expense,
  onResolved,
}: {
  expense: ExpenseSummary
  onResolved: () => void
}) {
  const [approveOpen, setApproveOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)

  const approveMutation = useApproveExpense()
  const rejectMutation = useRejectExpense()
  const canDecide = expense.status === 'PENDING'

  const categoryLabel = getExpenseCategoryLabel(expense.category)
  const categoryBadge =
    MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
    MEP_EXPENSE_CATEGORY_BADGES.OTHER

  const budget = expense.projectBudgetSummary
  const estimatedCost =
    budget?.estimatedCost ?? expense.project.estimatedCost ?? 0
  const approvedTotal = budget?.approvedExpensesTotal ?? 0
  const pendingTotal = budget?.pendingExpensesTotal ?? 0
  const currentAbsorption =
    budget?.absorptionPercent ??
    (estimatedCost > 0 ? Math.round((approvedTotal / estimatedCost) * 100) : 0)
  const projectedIfApproved = canDecide
    ? approvedTotal + expense.amount
    : approvedTotal
  const projectedAbsorption =
    estimatedCost > 0
      ? Math.round((projectedIfApproved / estimatedCost) * 100)
      : projectedIfApproved > 0
        ? 100
        : 0
  const effectiveAbsorption = Math.max(currentAbsorption, projectedAbsorption)
  const isOverBudget = estimatedCost > 0 && effectiveAbsorption > 100
  const isWarningBudget =
    estimatedCost > 0 && !isOverBudget && effectiveAbsorption >= 80

  const signedUrls = useSignedAttachmentUrls([expense.receiptUrl])
  const receiptUrl = isStoragePath(expense.receiptUrl)
    ? (signedUrls[expense.receiptUrl] ?? null)
    : null

  const handleApprove = () => {
    approveMutation.mutate(expense.id, {
      onSuccess: () => {
        toast.success(`Klaim ${categoryLabel} disetujui`)
        setApproveOpen(false)
        onResolved()
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, 'Gagal menyetujui klaim biaya')),
    })
  }

  const handleReject = () => {
    if (!reason.trim()) {
      setReasonError('Alasan penolakan wajib diisi.')
      return
    }
    setReasonError(null)
    rejectMutation.mutate(
      { id: expense.id, rejectionReason: reason.trim() },
      {
        onSuccess: () => {
          toast.success(`Klaim ${categoryLabel} ditolak`)
          setRejectOpen(false)
          setReason('')
          onResolved()
        },
        onError: (error) =>
          toast.error(getApiErrorMessage(error, 'Gagal menolak klaim biaya')),
      },
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs font-semibold text-sky-700">
              {expense.project.projectCode}
            </span>
            <h2 className="text-base font-semibold text-slate-900">
              {categoryLabel}
            </h2>
            <span className="text-xs text-slate-500">
              Diajukan {formatDateTime(expense.createdAt)}
            </span>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
              EXPENSE_STATUS_BADGES[expense.status],
            )}
          >
            {EXPENSE_STATUS_LABELS[expense.status]}
          </span>
        </div>

        {(isOverBudget || isWarningBudget) && (
          <div
            role="status"
            className={cn(
              'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs',
              isOverBudget
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-amber-200 bg-amber-50 text-amber-900',
            )}
          >
            <AlertTriangle
              className={cn(
                'mt-0.5 size-4 shrink-0',
                isOverBudget ? 'text-rose-600' : 'text-amber-600',
              )}
            />
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold">
                {isOverBudget
                  ? `Peringatan Over Budget (${effectiveAbsorption}%)`
                  : `Peringatan Anggaran Zona Warning (${effectiveAbsorption}%)`}
              </p>
              <p className="text-[11px] leading-relaxed">
                {canDecide
                  ? `Serapan proyek saat ini ${currentAbsorption}% dan akan menjadi ${projectedAbsorption}% jika klaim ini disetujui. Persetujuan tetap dapat dilanjutkan sesuai kebijakan Finance.`
                  : `Serapan anggaran proyek mencapai ${currentAbsorption}% dari estimasi biaya SPK.`}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <InfoItem label="Proyek">
            {expense.project.title}
            <span className="block text-[11px] text-slate-500">
              {expense.project.client.companyName}
            </span>
          </InfoItem>
          <InfoItem label="Pengaju">
            {expense.submittedBy.fullName}
            <span className="block text-[11px] text-slate-500">
              {expense.submittedBy.email}
            </span>
          </InfoItem>
          <InfoItem label="Kategori MEP">
            <span
              className={cn(
                'mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                categoryBadge,
              )}
            >
              {categoryLabel}
            </span>
          </InfoItem>
          <InfoItem label="Tanggal Biaya">
            {formatDate(expense.expenseDate ?? expense.createdAt)}
          </InfoItem>
        </div>

        <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5">
          <p className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
            Nominal Klaim
          </p>
          <p className="text-lg font-bold tabular-nums text-sky-900">
            {formatCurrency(expense.amount)}
          </p>
        </div>

        {budget && estimatedCost > 0 ? (
          <div className="flex flex-col gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                Serapan Anggaran SPK
              </p>
              {canDecide ? (
                <span className="text-[11px] font-semibold tabular-nums text-slate-600">
                  Proyeksi: {projectedAbsorption}%
                </span>
              ) : null}
            </div>
            <BudgetAbsorptionBar
              estimatedCost={estimatedCost}
              approvedExpenses={projectedIfApproved}
            />
            <div className="grid grid-cols-2 gap-2 border-t border-slate-200 pt-2 text-[11px] text-slate-600">
              <div>
                <span className="block text-[10px] text-slate-400">
                  Disetujui Saat Ini
                </span>
                <span className="font-semibold tabular-nums text-slate-800">
                  {formatCurrency(approvedTotal)}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-slate-400">
                  Total Pending Proyek
                </span>
                <span className="font-semibold tabular-nums text-amber-700">
                  {formatCurrency(pendingTotal)}
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Deskripsi
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            {expense.description}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">
            Foto Struk / Bukti Pembelian
          </p>
          {receiptUrl ? (
            <button
              type="button"
              onClick={() => setPhotoOpen(true)}
              className="group relative block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                src={receiptUrl}
                alt={`Struk ${categoryLabel}`}
                className="h-44 w-full object-cover transition-transform group-hover:scale-[1.02]"
              />
              <span className="absolute right-2 bottom-2 rounded bg-slate-900/75 px-2 py-1 text-[10px] font-semibold text-white">
                Lihat Foto
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-slate-50 py-8 text-center">
              <ReceiptText className="size-5 text-slate-400" />
              <p className="text-xs text-slate-400">
                Tidak ada lampiran struk.
              </p>
            </div>
          )}
        </div>

        {!canDecide && expense.approvedBy ? (
          <div
            className={cn(
              'rounded-lg border px-3 py-2 text-xs',
              expense.status === 'REJECTED'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700',
            )}
          >
            <span className="font-semibold">
              {expense.status === 'REJECTED' ? 'Ditolak' : 'Disetujui'} oleh{' '}
              {expense.approvedBy.fullName}
            </span>
            {expense.rejectionReason ? (
              <span className="block">
                Alasan: {expense.rejectionReason}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {canDecide ? (
        <div className="flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white p-3 sm:flex-row">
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
            <XCircle className="size-4" />
            Tolak
          </Button>
          <Button
            type="button"
            className="gap-2 bg-emerald-600 hover:bg-emerald-700 sm:flex-1"
            onClick={() => setApproveOpen(true)}
          >
            <CheckCircle2 className="size-4" />
            Setujui Klaim
          </Button>
        </div>
      ) : null}

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">
              Setujui klaim {categoryLabel}?
            </DialogTitle>
            <DialogDescription className="text-xs">
              Klaim senilai {formatCurrency(expense.amount)} untuk proyek{' '}
              {expense.project.projectCode} akan disetujui dan masuk ke
              perhitungan profit riil. Aksi ini tercatat di Audit Trail.
            </DialogDescription>
          </DialogHeader>
          {(isOverBudget || isWarningBudget) && (
            <div
              className={cn(
                'flex items-start gap-2 rounded-lg border px-3 py-2 text-xs',
                isOverBudget
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800',
              )}
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Catatan anggaran: menyetujui klaim ini menjadikan serapan biaya
                proyek sebesar <strong>{projectedAbsorption}%</strong> dari
                estimasi SPK.
              </span>
            </div>
          )}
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
              className="bg-emerald-600 hover:bg-emerald-700"
              disabled={approveMutation.isPending}
              onClick={handleApprove}
            >
              {approveMutation.isPending
                ? 'Menyetujui...'
                : 'Setujui Klaim'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">
              Tolak klaim {categoryLabel}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Alasan penolakan wajib diisi agar staf lapangan memahami koreksi
              yang diperlukan.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="expense-reject-reason"
              className="text-xs font-semibold"
            >
              Alasan Penolakan <span className="text-rose-600">*</span>
            </Label>
            <Textarea
              id="expense-reject-reason"
              value={reason}
              aria-invalid={Boolean(reasonError)}
              aria-describedby={
                reasonError ? 'expense-reject-reason-error' : undefined
              }
              onChange={(event) => {
                setReason(event.target.value)
                if (event.target.value.trim()) {
                  setReasonError(null)
                }
              }}
              placeholder="Contoh: Foto struk tidak terbaca atau nominal tidak sesuai bukti."
              rows={3}
            />
            <FieldError id="expense-reject-reason-error" message={reasonError} />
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
              className="bg-rose-600 hover:bg-rose-700"
              disabled={rejectMutation.isPending}
              onClick={handleReject}
            >
              {rejectMutation.isPending ? 'Menolak...' : 'Kirim Penolakan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FullscreenPhotoViewer
        open={photoOpen}
        onOpenChange={setPhotoOpen}
        projectCode={expense.project.projectCode}
        photos={
          receiptUrl
            ? [
                {
                  url: receiptUrl,
                  title: categoryLabel,
                  caption: `${expense.project.projectCode} — ${expense.project.title}`,
                },
              ]
            : []
        }
      />
    </div>
  )
}
