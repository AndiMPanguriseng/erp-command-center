import {
  ExternalLink,
  Fuel,
  Hammer,
  HardHat,
  Loader2,
  MoreHorizontal,
  Package,
  ReceiptText,
  RefreshCw,
  Wrench,
} from 'lucide-react'
import {
  type ComponentType,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { PhotoUploadField } from '@/components/field/photo-upload-field'
import { CurrencyInput } from '@/components/forms/currency-input'
import { FieldError } from '@/components/forms/field-error'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  useCreateExpense,
  useExpenses,
  useFieldTasks,
} from '@/hooks/use-field'
import { getApiErrorMessage } from '@/lib/api'
import { openAttachment } from '@/lib/attachments'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
} from '@/lib/format'
import {
  MEP_EXPENSE_CATEGORY_OPTIONS,
  type MepExpenseCategoryOption,
} from '@/lib/mep-presets'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
  getExpenseCategoryLabel,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'

const MAX_DESCRIPTION_LENGTH = 1000

const CATEGORY_ICON_MAP: Record<
  MepExpenseCategoryOption['value'],
  ComponentType<{ className?: string }>
> = {
  SPAREPART: Wrench,
  CONSUMABLES: Package,
  EQUIPMENT_RENTAL: Hammer,
  TRANSPORT: Fuel,
  SUBCONTRACTOR: HardHat,
  OTHER: MoreHorizontal,
}

const CATEGORY_SHORT_LABELS: Record<MepExpenseCategoryOption['value'], string> =
  {
    SPAREPART: 'Sparepart',
    CONSUMABLES: 'Consumables',
    EQUIPMENT_RENTAL: 'Sewa Alat',
    TRANSPORT: 'Transport',
    SUBCONTRACTOR: 'Subkon',
    OTHER: 'Lainnya',
  }

export function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: expenses, isPending, isFetching, refetch } = useExpenses()
  const { data: tasks } = useFieldTasks()
  const [projectId, setProjectId] = useState('')
  const [category, setCategory] = useState<
    MepExpenseCategoryOption['value'] | ''
  >('SPAREPART')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState<number | null>(null)
  const [receipt, setReceipt] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const createExpense = useCreateExpense()

  const requestedProjectId = searchParams.get('projectId')

  const clearProjectIdParam = useCallback(() => {
    if (!searchParams.has('projectId')) {
      return
    }
    const next = new URLSearchParams(searchParams)
    next.delete('projectId')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const matchedParamProjectId = useMemo(() => {
    if (!requestedProjectId || !tasks) {
      return null
    }
    return tasks.some((task) => task.projectId === requestedProjectId)
      ? requestedProjectId
      : null
  }, [requestedProjectId, tasks])

  // Strip invalid or unauthorized projectId query param once tasks load.
  useEffect(() => {
    if (tasks && requestedProjectId && !matchedParamProjectId) {
      clearProjectIdParam()
    }
  }, [tasks, requestedProjectId, matchedParamProjectId, clearProjectIdParam])

  const projectItems = useMemo(() => {
    const items: Record<string, string> = {}
    for (const task of tasks ?? []) {
      items[task.projectId] = `${task.projectCode} • ${task.title}`
    }
    return items
  }, [tasks])

  const activeProjectId = projectId || matchedParamProjectId || ''
  const isBusy = isUploading || createExpense.isPending

  const selectedCategoryOption = useMemo(
    () =>
      MEP_EXPENSE_CATEGORY_OPTIONS.find((item) => item.value === category) ??
      null,
    [category],
  )

  const isAmountValid =
    amount !== null && Number.isFinite(amount) && amount > 0
  const trimmedDescription = description.trim()

  const projectError =
    submitAttempted && !activeProjectId
      ? 'Pilih proyek / SPK terlebih dahulu.'
      : null
  const categoryError =
    submitAttempted && !category ? 'Pilih salah satu kategori biaya MEP.' : null
  const descriptionError =
    submitAttempted && !trimmedDescription
      ? 'Deskripsi pengeluaran wajib diisi.'
      : trimmedDescription.length > MAX_DESCRIPTION_LENGTH
        ? `Deskripsi maksimal ${MAX_DESCRIPTION_LENGTH} karakter.`
        : null
  const amountError =
    submitAttempted && !isAmountValid
      ? 'Nominal biaya harus lebih besar dari Rp 0.'
      : null
  const receiptError =
    submitAttempted && !receipt
      ? 'Foto struk wajib diunggah sebagai bukti klaim.'
      : null

  const summary = useMemo(() => {
    const list = expenses ?? []
    let pendingCount = 0
    let pendingTotal = 0
    let approvedCount = 0
    let approvedTotal = 0
    let rejectedCount = 0

    for (const item of list) {
      const val = Number(item.amount)
      const safeVal = Number.isFinite(val) ? val : 0
      if (item.status === 'PENDING') {
        pendingCount += 1
        pendingTotal += safeVal
      } else if (item.status === 'APPROVED') {
        approvedCount += 1
        approvedTotal += safeVal
      } else if (item.status === 'REJECTED') {
        rejectedCount += 1
      }
    }

    return {
      pendingCount,
      pendingTotal,
      approvedCount,
      approvedTotal,
      rejectedCount,
    }
  }, [expenses])

  const handleProjectChange = (value: string | null) => {
    const nextProjectId = typeof value === 'string' ? value : ''
    setProjectId(nextProjectId)
    if (matchedParamProjectId) {
      clearProjectIdParam()
    }
  }

  const handleSubmitClaim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitAttempted(true)

    const validAmount =
      amount !== null && Number.isFinite(amount) && amount > 0 ? amount : null

    if (
      !activeProjectId ||
      !category ||
      !trimmedDescription ||
      trimmedDescription.length > MAX_DESCRIPTION_LENGTH ||
      validAmount === null ||
      !receipt
    ) {
      toast.error('Periksa kembali isian klaim biaya yang masih kurang')
      return
    }

    setIsUploading(true)
    let receiptUrl: string
    try {
      receiptUrl = await uploadToBucket('receipts', receipt)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Gagal mengunggah foto struk',
      )
      return
    } finally {
      setIsUploading(false)
    }

    try {
      await createExpense.mutateAsync({
        projectId: activeProjectId,
        category,
        description: trimmedDescription,
        amount: validAmount,
        receiptUrl,
      })
      toast.success('Klaim biaya berhasil diajukan')
      setProjectId('')
      setCategory('SPAREPART')
      setDescription('')
      setAmount(null)
      setReceipt(null)
      setSubmitAttempted(false)
      clearProjectIdParam()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mengajukan klaim biaya'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mobile-glass flex flex-col items-center gap-3 rounded-3xl px-8 py-6">
          <Loader2 className="size-7 animate-spin text-brand-cyan" />
          <p className="text-xs font-semibold text-ink-secondary">
            Memuat klaim biaya...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <p className="text-xs font-medium text-ink-secondary">
          Unggah struk untuk verifikasi Finance
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          aria-label="Segarkan daftar klaim biaya"
          className="mobile-glass inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-ink-secondary transition-colors hover:text-brand-cyan"
        >
          <RefreshCw className={cn('size-3.5', isFetching && 'animate-spin')} />
          <span>Segarkan</span>
        </button>
      </div>

      {/* Primary Form Card — v2 Mobile Glass */}
      <form
        onSubmit={handleSubmitClaim}
        noValidate
        className="mobile-glass flex flex-col gap-4 rounded-3xl p-4"
      >
        {/* Proyek SPK Selector */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-bold text-ink-secondary">
            Proyek SPK <span className="text-sem-danger">*</span>
          </Label>
          <Select
            items={projectItems}
            value={activeProjectId || null}
            onValueChange={handleProjectChange}
            disabled={isBusy}
          >
            <SelectTrigger
              aria-invalid={Boolean(projectError)}
              aria-describedby={
                projectError ? 'expense-project-error' : undefined
              }
              className={cn(
                'h-12 min-h-12 w-full rounded-2xl border-slate-200 bg-white text-xs font-bold text-ink-primary data-[size=default]:h-12',
                projectError && 'border-rose-300',
              )}
            >
              <SelectValue placeholder="Pilih SPK aktif..." />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {tasks?.map((task) => (
                <SelectItem key={task.projectId} value={task.projectId}>
                  {task.projectCode} • {task.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="expense-project-error" message={projectError} />
        </div>

        {/* 2x3 Interactive MEP Category Tap-Grid */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-bold text-ink-secondary">
            Kategori Biaya MEP <span className="text-sem-danger">*</span>
          </Label>
          <div
            role="radiogroup"
            aria-label="Kategori Biaya MEP"
            aria-describedby={
              categoryError ? 'expense-category-error' : undefined
            }
            className="grid grid-cols-3 gap-2"
          >
            {MEP_EXPENSE_CATEGORY_OPTIONS.map((option) => {
              const Icon = CATEGORY_ICON_MAP[option.value]
              const isSelected = category === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isBusy}
                  onClick={() => setCategory(option.value)}
                  className={cn(
                    'flex h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1.5 text-[11px] transition-all focus-visible:ring-2 focus-visible:ring-sky-400/50 focus-visible:outline-none active:scale-[0.98] disabled:opacity-50',
                    isSelected
                      ? 'brand-grad font-bold text-white shadow-cta'
                      : 'border border-slate-200 bg-slate-50 font-semibold text-ink-primary hover:border-sky-300 hover:bg-sky-50/70',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-[18px]',
                      isSelected ? 'text-white' : 'text-brand-cyan',
                    )}
                  />
                  <span className="truncate">
                    {CATEGORY_SHORT_LABELS[option.value]}
                  </span>
                </button>
              )
            })}
          </div>
          {selectedCategoryOption ? (
            <p className="text-[11px] font-medium text-ink-muted">
              {selectedCategoryOption.label}: {selectedCategoryOption.hint}
            </p>
          ) : null}
          <FieldError id="expense-category-error" message={categoryError} />
        </div>

        {/* Nominal Klaim (CurrencyInput) */}
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="expense-amount"
            className="text-xs font-bold text-ink-secondary"
          >
            Nominal Klaim <span className="text-sem-danger">*</span>
          </Label>
          <CurrencyInput
            id="expense-amount"
            value={amount}
            onValueChange={setAmount}
            disabled={isBusy}
            invalid={Boolean(amountError)}
            describedBy={amountError ? 'expense-amount-error' : undefined}
            placeholder="0"
            className={cn(
              'h-12 rounded-2xl border-slate-200 bg-white font-mono text-lg font-extrabold text-ink-primary',
              amountError && 'border-rose-300 focus-visible:ring-rose-500/30',
            )}
          />
          <FieldError id="expense-amount-error" message={amountError} />
        </div>

        {/* Deskripsi Singkat */}
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="expense-description"
            className="text-xs font-bold text-ink-secondary"
          >
            Deskripsi Singkat <span className="text-sem-danger">*</span>
          </Label>
          <Textarea
            id="expense-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isBusy}
            rows={2}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={
              descriptionError ? 'expense-description-error' : undefined
            }
            placeholder="Contoh: Pembelian contactor Schneider & seal kit pompa CHWP"
            className={cn(
              'rounded-2xl border-slate-200 bg-white text-xs text-ink-primary',
              descriptionError &&
                'border-rose-300 focus-visible:ring-rose-500/30',
            )}
          />
          <FieldError
            id="expense-description-error"
            message={descriptionError}
          />
        </div>

        {/* Foto Struk / Nota (Signed URL backend upload) */}
        <div className="flex flex-col gap-1.5">
          <PhotoUploadField
            id="expense-receipt"
            label="Foto Struk / Nota"
            file={receipt}
            onChange={setReceipt}
            disabled={isBusy}
            required
            requiredBadge="Wajib"
            emptyTitle="Ambil Foto Struk / Nota"
            emptySubtitle="JPG, PNG, WEBP • Maks. 10 MB"
          />
          <FieldError id="expense-receipt-error" message={receiptError} />
        </div>

        {/* Primary 48px Gradient Pill Submit CTA */}
        <button
          type="submit"
          disabled={isBusy}
          className="brand-grad flex h-12 min-h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white shadow-cta transition-all hover:opacity-95 focus-visible:ring-2 focus-visible:ring-sky-400/60 focus-visible:outline-none active:scale-[0.99] disabled:opacity-60"
        >
          {isUploading
            ? 'Mengunggah Struk...'
            : createExpense.isPending
              ? 'Mengirim Klaim...'
              : 'Kirim Klaim Biaya'}
        </button>
      </form>

      {/* Summary 3 Bento Strips */}
      <section
        aria-label="Ringkasan Klaim Biaya"
        className="grid grid-cols-3 gap-2.5"
      >
        <div className="mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center">
          <span className="font-mono text-lg font-extrabold text-amber-800 tabular-nums">
            {summary.pendingCount}
          </span>
          <span className="text-[11px] font-semibold text-ink-secondary">
            Menunggu
          </span>
          <span className="mt-0.5 max-w-full truncate font-mono text-[10px] font-semibold text-ink-muted tabular-nums">
            {formatCompactCurrency(summary.pendingTotal)}
          </span>
        </div>

        <div className="mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center">
          <span className="font-mono text-lg font-extrabold text-sem-success tabular-nums">
            {summary.approvedCount}
          </span>
          <span className="text-[11px] font-semibold text-ink-secondary">
            Disetujui
          </span>
          <span className="mt-0.5 max-w-full truncate font-mono text-[10px] font-semibold text-ink-muted tabular-nums">
            {formatCompactCurrency(summary.approvedTotal)}
          </span>
        </div>

        <div className="mobile-glass flex flex-col items-center justify-center rounded-2xl p-3 text-center">
          <span className="font-mono text-lg font-extrabold text-sem-danger tabular-nums">
            {summary.rejectedCount}
          </span>
          <span className="text-[11px] font-semibold text-ink-secondary">
            Ditolak
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-ink-muted">
            Perlu revisi
          </span>
        </div>
      </section>

      {/* Recent Submitted Claims Feed */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-extrabold tracking-wider text-ink-secondary uppercase">
            Klaim Diajukan ({expenses?.length ?? 0})
          </h2>
        </div>

        {!expenses || expenses.length === 0 ? (
          <div className="mobile-glass flex flex-col items-center justify-center rounded-3xl px-6 py-8 text-center">
            <ReceiptText className="size-7 text-ink-muted" />
            <p className="mt-2 text-xs font-bold text-ink-primary">
              Belum ada klaim biaya
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Isi formulir di atas untuk mengajukan klaim pertama Anda.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {expenses.map((expense) => {
              const isRejected = expense.status === 'REJECTED'
              return (
                <article
                  key={expense.id}
                  className={cn(
                    'mobile-glass flex flex-col gap-2 rounded-2xl p-4',
                    isRejected && 'border-l-4 border-l-sem-danger',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-ink-primary">
                        {getExpenseCategoryLabel(expense.category)} •{' '}
                        <span className="font-mono text-brand-cyan">
                          {expense.project.projectCode}
                        </span>
                      </p>
                      <p className="mt-0.5 font-mono text-base font-extrabold text-ink-primary tabular-nums">
                        {formatCurrency(Number(expense.amount))}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                        EXPENSE_STATUS_BADGES[expense.status],
                      )}
                    >
                      {EXPENSE_STATUS_LABELS[expense.status]}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-xs font-medium text-ink-secondary">
                    {expense.description}
                  </p>

                  {isRejected && expense.rejectionReason ? (
                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-900">
                      Alasan Finance: {expense.rejectionReason}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                      {formatDate(expense.createdAt)}
                    </span>
                    {isStoragePath(expense.receiptUrl) ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isStoragePath(expense.receiptUrl)) {
                            return
                          }
                          openAttachment(expense.receiptUrl).catch((error) =>
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : 'Gagal membuka struk',
                            ),
                          )
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 text-[11px] font-bold text-sky-900 transition-colors hover:bg-sky-100"
                      >
                        <ExternalLink className="size-3.5 text-brand-cyan" />
                        <span>Lihat Struk</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-ink-muted">
                        Tanpa struk
                      </span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
