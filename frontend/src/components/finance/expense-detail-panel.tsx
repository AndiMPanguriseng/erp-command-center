import {
  AlertTriangle,
  CheckCircle2,
  ReceiptText,
  XCircle,
  ZoomIn,
} from 'lucide-react'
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
      <span className="text-[10px] font-semibold text-ink-muted">{label}</span>
      <span className="text-xs font-bold text-ink-primary">{children}</span>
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
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-xs font-bold text-brand-cyan">
                {expense.project.projectCode}
              </span>
              <span
                className={cn(
                  'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold',
                  categoryBadge,
                )}
              >
                {categoryLabel}
              </span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-ink-primary">
              {formatCurrency(expense.amount)}
            </h2>
            <span className="text-xs text-ink-muted">
              Diajukan {formatDateTime(expense.createdAt)}
            </span>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold',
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
              'flex flex-col gap-2.5 rounded-2xl border p-4 text-xs',
              isOverBudget
                ? 'border-rose-300 bg-rose-50/95 text-rose-900'
                : 'border-amber-300 bg-amber-50/95 text-amber-900',
            )}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  isOverBudget ? 'text-sem-danger' : 'text-sem-warning',
                )}
              />
              <div className="flex flex-col gap-1">
                <p className="font-bold leading-snug">
                  {isOverBudget
                    ? `Peringatan Serapan Anggaran — Over Budget (${effectiveAbsorption}%)`
                    : `Peringatan Serapan Anggaran — Zona Warning (${effectiveAbsorption}%)`}
                </p>
                <p className="text-[11px] leading-relaxed opacity-90">
                  {canDecide
                    ? `Jika klaim ini disetujui, serapan budget proyek ${expense.project.projectCode} mencapai ${projectedAbsorption}% (saat ini ${currentAbsorption}% dari estimasi ${formatCurrency(estimatedCost)}). Persetujuan tetap dapat dilanjutkan sesuai kebijakan Finance.`
                    : `Serapan anggaran proyek ${expense.project.projectCode} mencapai ${currentAbsorption}% dari estimasi ${formatCurrency(estimatedCost)}.`}
                </p>
              </div>
            </div>
            <div
              className={cn(
                'h-2.5 w-full overflow-hidden rounded-full',
                isOverBudget ? 'bg-rose-200' : 'bg-amber-200',
              )}
            >
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  isOverBudget ? 'bg-sem-danger' : 'bg-sem-warning',
                )}
                style={{
                  width: `${Math.min(100, Math.max(0, effectiveAbsorption))}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-slate-200/80 bg-white/85 p-4 text-xs sm:grid-cols-2">
          <InfoItem label="Deskripsi Klaim">
            <span className="leading-relaxed">{expense.description}</span>
          </InfoItem>
          <InfoItem label="Diajukan Oleh &amp; Tanggal">
            {expense.submittedBy.fullName} •{' '}
            {formatDate(expense.expenseDate ?? expense.createdAt)}
            <span className="mt-0.5 block font-normal text-[11px] text-ink-muted">
              {expense.submittedBy.email}
            </span>
          </InfoItem>
          <InfoItem label="Proyek &amp; Klien">
            {expense.project.title}
            <span className="mt-0.5 block font-normal text-[11px] text-ink-muted">
              {expense.project.client.companyName}
            </span>
          </InfoItem>
          <InfoItem label="Nominal Klaim">
            <span className="font-mono text-sm font-extrabold text-brand-cyan tabular-nums">
              {formatCurrency(expense.amount)}
            </span>
          </InfoItem>
        </div>

        {budget && estimatedCost > 0 ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">
                Serapan Anggaran SPK
              </p>
              {canDecide ? (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-ink-primary tabular-nums">
                  Proyeksi: {projectedAbsorption}%
                </span>
              ) : null}
            </div>
            <BudgetAbsorptionBar
              estimatedCost={estimatedCost}
              approvedExpenses={projectedIfApproved}
            />
            <div className="grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-2.5 text-xs">
              <div>
                <span className="block text-[10px] font-semibold text-ink-muted">
                  Disetujui Saat Ini
                </span>
                <span className="font-mono font-bold text-ink-primary tabular-nums">
                  {formatCurrency(approvedTotal)}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-semibold text-ink-muted">
                  Total Pending Proyek
                </span>
                <span className="font-mono font-bold text-amber-800 tabular-nums">
                  {formatCurrency(pendingTotal)}
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">
            Foto Struk / Bukti Pembelian
          </p>
          {receiptUrl ? (
            <button
              type="button"
              onClick={() => setPhotoOpen(true)}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 text-left"
            >
              <img
                src={receiptUrl}
                alt={`Struk ${categoryLabel}`}
                className="h-52 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-ink-primary shadow-md backdrop-blur-sm transition-colors group-hover:bg-sky-50 group-hover:text-brand-cyan">
                <ZoomIn className="size-3.5" />
                Perbesar Struk
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-300 bg-white/60 py-9 text-center">
              <ReceiptText className="size-5 text-ink-muted" />
              <p className="text-xs font-medium text-ink-muted">
                Tidak ada lampiran struk.
              </p>
            </div>
          )}
        </div>

        {!canDecide && expense.approvedBy ? (
          <div
            className={cn(
              'rounded-2xl border px-4 py-3 text-xs',
              expense.status === 'REJECTED'
                ? 'border-rose-200 bg-rose-50/90 text-rose-800'
                : 'border-emerald-200 bg-emerald-50/90 text-emerald-800',
            )}
          >
            <span className="font-bold">
              {expense.status === 'REJECTED' ? 'Ditolak' : 'Disetujui'} oleh{' '}
              {expense.approvedBy.fullName}
            </span>
            {expense.rejectionReason ? (
              <span className="mt-1 block">
                Alasan: {expense.rejectionReason}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {canDecide ? (
        <div className="flex shrink-0 flex-col gap-2.5 border-t border-slate-200/70 bg-white/75 px-5 py-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="gap-2 border-rose-300 bg-white text-rose-800 hover:border-rose-400 hover:bg-rose-50 hover:text-rose-900 sm:px-5"
            onClick={() => {
              setReason('')
              setReasonError(null)
              setRejectOpen(true)
            }}
          >
            <XCircle className="size-4" />
            Tolak Klaim
          </Button>
          <Button
            type="button"
            className="gap-2 sm:px-6"
            onClick={() => setApproveOpen(true)}
          >
            <CheckCircle2 className="size-4" />
            Setujui Biaya
          </Button>
        </div>
      ) : null}

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              Setujui klaim {categoryLabel}?
            </DialogTitle>
            <DialogDescription className="text-xs text-ink-secondary">
              Klaim senilai{' '}
              <span className="font-mono font-bold text-ink-primary">
                {formatCurrency(expense.amount)}
              </span>{' '}
              untuk proyek{' '}
              <span className="font-mono font-bold text-brand-cyan">
                {expense.project.projectCode}
              </span>{' '}
              akan disetujui dan masuk ke perhitungan profit riil. Aksi ini
              tercatat di Audit Trail.
            </DialogDescription>
          </DialogHeader>
          {(isOverBudget || isWarningBudget) && (
            <div
              className={cn(
                'flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs',
                isOverBudget
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900',
              )}
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Catatan anggaran: menyetujui klaim ini menjadikan serapan biaya
                proyek sebesar{' '}
                <strong className="font-mono">{projectedAbsorption}%</strong>{' '}
                dari estimasi SPK.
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
              disabled={approveMutation.isPending}
              onClick={handleApprove}
            >
              {approveMutation.isPending
                ? 'Menyetujui...'
                : 'Setujui Biaya'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-ink-primary">
              Tolak klaim {categoryLabel}
            </DialogTitle>
            <DialogDescription className="text-xs text-ink-secondary">
              Alasan penolakan wajib diisi agar staf lapangan memahami koreksi
              yang diperlukan.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="expense-reject-reason"
              className="text-xs font-bold text-ink-secondary"
            >
              Alasan Penolakan <span className="text-sem-danger">*</span>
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
              variant="destructive"
              className="bg-sem-danger text-white hover:bg-rose-700"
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
