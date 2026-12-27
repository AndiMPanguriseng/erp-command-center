import {
  Calculator,
  Check,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  ReceiptText,
  RefreshCw,
} from 'lucide-react'
import {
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
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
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
  MEP_EXPENSE_CATEGORY_BADGES,
  getExpenseCategoryLabel,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'

const MAX_DESCRIPTION_LENGTH = 1000
const DEFAULT_CATEGORY_BADGE = 'border-slate-200 bg-slate-100 text-slate-700'

export function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: expenses, isPending, refetch } = useExpenses()
  const { data: tasks } = useFieldTasks()
  const [openClaim, setOpenClaim] = useState(false)
  const [projectId, setProjectId] = useState('')
  const [category, setCategory] = useState<
    MepExpenseCategoryOption['value'] | ''
  >('')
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
      items[task.projectId] = `${task.projectCode} — ${task.title}`
    }
    return items
  }, [tasks])

  const isClaimOpen = openClaim || Boolean(matchedParamProjectId)
  const activeProjectId = projectId || matchedParamProjectId || ''
  const isBusy = isUploading || createExpense.isPending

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

  const handleClaimOpenChange = (nextOpen: boolean) => {
    setOpenClaim(nextOpen)
    if (!nextOpen) {
      setProjectId('')
      setReceipt(null)
      setSubmitAttempted(false)
      clearProjectIdParam()
    }
  }

  const handleProjectChange = (value: string | null) => {
    const nextProjectId = typeof value === 'string' ? value : ''
    setProjectId(nextProjectId)
    if (matchedParamProjectId) {
      setOpenClaim(true)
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
      setOpenClaim(false)
      setProjectId('')
      setCategory('')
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
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
        <p className="mt-2 text-sm text-slate-500">Memuat klaim biaya...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Klaim Biaya
          </h1>
          <p className="text-xs text-slate-500">
            Ajukan klaim sparepart, freon, alat, atau transport dengan struk.
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          size="icon"
          aria-label="Segarkan daftar klaim biaya"
          className="size-9 shrink-0 bg-white"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <Button
        type="button"
        onClick={() => {
          setSubmitAttempted(false)
          setOpenClaim(true)
        }}
        className="h-11 min-h-11 w-full bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800"
      >
        <Plus className="mr-1.5 h-4 w-4" />
        Ajukan Klaim Biaya Baru
      </Button>

      <div className="grid grid-cols-3 gap-2.5">
        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <Calculator className="h-4 w-4 text-amber-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {summary.pendingCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Menunggu
            </span>
            <span className="mt-0.5 truncate text-[10px] font-semibold tabular-nums text-amber-700">
              {formatCompactCurrency(summary.pendingTotal)}
            </span>
          </CardContent>
        </Card>
        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <ReceiptText className="h-4 w-4 text-emerald-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {summary.approvedCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Disetujui
            </span>
            <span className="mt-0.5 truncate text-[10px] font-semibold tabular-nums text-emerald-700">
              {formatCompactCurrency(summary.approvedTotal)}
            </span>
          </CardContent>
        </Card>
        <Card className="border-slate-200/90 bg-white shadow-xs">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <FileText className="h-4 w-4 text-rose-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {summary.rejectedCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Ditolak
            </span>
            <span className="mt-0.5 text-[10px] text-slate-400">
              Perlu revisi
            </span>
          </CardContent>
        </Card>
      </div>

      {!expenses || expenses.length === 0 ? (
        <Card className="border-dashed bg-white">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <ReceiptText className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-2 text-sm font-semibold text-slate-900">
              Belum ada klaim biaya
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Mulai mengajukan klaim biaya pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {expenses.map((expense) => {
            const categoryBadgeClass =
              MEP_EXPENSE_CATEGORY_BADGES[expense.category] ??
              DEFAULT_CATEGORY_BADGE

            return (
              <Card
                key={expense.id}
                className="border-slate-200/90 bg-white shadow-xs"
              >
                <CardContent className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-xs font-semibold text-sky-700">
                        {expense.project.projectCode}
                      </span>
                      <p className="truncate text-xs text-slate-500">
                        {expense.project.title}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        EXPENSE_STATUS_BADGES[expense.status],
                      )}
                    >
                      {EXPENSE_STATUS_LABELS[expense.status]}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                        categoryBadgeClass,
                      )}
                    >
                      {getExpenseCategoryLabel(expense.category)}
                    </span>
                    <p className="line-clamp-2 text-xs text-slate-600">
                      {expense.description}
                    </p>
                  </div>

                  {expense.status === 'REJECTED' && expense.rejectionReason ? (
                    <p className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
                      Alasan ditolak: {expense.rejectionReason}
                    </p>
                  ) : null}

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <div>
                      <p className="text-sm font-bold tabular-nums text-slate-900">
                        {formatCurrency(Number(expense.amount))}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDate(expense.createdAt)}
                      </p>
                    </div>

                    {isStoragePath(expense.receiptUrl) ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="min-h-9 bg-white px-3 hover:border-sky-300 hover:text-sky-800"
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
                      >
                        <ExternalLink className="mr-1.5 h-3.5 w-3.5 text-sky-700" />
                        Lihat Struk
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Tanpa struk
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Sheet open={isClaimOpen} onOpenChange={handleClaimOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl bg-white p-0"
        >
          <SheetHeader className="shrink-0 border-b border-slate-100 bg-white px-4 pt-4 pb-3 pr-12">
            <SheetTitle className="text-base font-semibold text-slate-900">
              Ajukan Klaim Biaya
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500">
              Pilih kategori MEP, masukkan nominal, dan unggah foto struk bukti.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmitClaim}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-900">
                  Proyek / SPK <span className="text-rose-600">*</span>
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
                      'h-11 min-h-11 w-full bg-white data-[size=default]:h-11',
                      projectError && 'border-rose-300',
                    )}
                  >
                    <SelectValue placeholder="Pilih proyek..." />
                  </SelectTrigger>
                  <SelectContent>
                    {tasks?.map((task) => (
                      <SelectItem key={task.projectId} value={task.projectId}>
                        {task.projectCode} — {task.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError id="expense-project-error" message={projectError} />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-900">
                  Kategori Biaya MEP <span className="text-rose-600">*</span>
                </Label>
                <div
                  role="radiogroup"
                  aria-label="Kategori Biaya MEP"
                  aria-describedby={
                    categoryError ? 'expense-category-error' : undefined
                  }
                  className="grid grid-cols-2 gap-2"
                >
                  {MEP_EXPENSE_CATEGORY_OPTIONS.map((option) => {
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
                          'relative flex min-h-16 flex-col items-start justify-start rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-500/30 disabled:opacity-50',
                          isSelected
                            ? 'border-sky-600 bg-sky-50/80 ring-2 ring-sky-500/20'
                            : categoryError
                              ? 'border-rose-200 bg-white hover:border-sky-300 hover:bg-slate-50'
                              : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50',
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span
                            className={cn(
                              'text-xs font-semibold',
                              isSelected ? 'text-sky-900' : 'text-slate-900',
                            )}
                          >
                            {option.label}
                          </span>
                          {isSelected ? (
                            <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white">
                              <Check className="size-2.5 stroke-[3]" />
                            </span>
                          ) : null}
                        </div>
                        <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500">
                          {option.hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <FieldError
                  id="expense-category-error"
                  message={categoryError}
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="expense-description"
                  className="text-sm font-medium text-slate-900"
                >
                  Deskripsi <span className="text-rose-600">*</span>
                </Label>
                <Textarea
                  id="expense-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isBusy}
                  rows={3}
                  aria-invalid={Boolean(descriptionError)}
                  aria-describedby={
                    descriptionError ? 'expense-description-error' : undefined
                  }
                  placeholder="Contoh: Pembelian 2 tabung Freon R410A & isolasi pipa chiller..."
                  className={cn(
                    'bg-white',
                    descriptionError &&
                      'border-rose-300 focus-visible:ring-rose-500/30',
                  )}
                />
                <FieldError
                  id="expense-description-error"
                  message={descriptionError}
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="expense-amount"
                  className="text-sm font-medium text-slate-900"
                >
                  Nominal Biaya <span className="text-rose-600">*</span>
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
                    'h-11 bg-white',
                    amountError &&
                      'border-rose-300 focus-visible:ring-rose-500/30',
                  )}
                />
                <FieldError id="expense-amount-error" message={amountError} />
              </div>

              <div className="space-y-2">
                <PhotoUploadField
                  id="expense-receipt"
                  label="Foto Struk"
                  file={receipt}
                  onChange={setReceipt}
                  disabled={isBusy}
                  required
                  requiredBadge="Wajib"
                  emptyTitle="Ambil atau Pilih Foto Struk"
                />
                <FieldError id="expense-receipt-error" message={receiptError} />
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleClaimOpenChange(false)}
                  disabled={isBusy}
                  className="h-12 min-h-12 shrink-0 px-4"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isBusy}
                  className="h-12 min-h-12 flex-1 bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800"
                >
                  {isUploading
                    ? 'Mengunggah Struk...'
                    : createExpense.isPending
                      ? 'Mengirim...'
                      : 'Ajukan Klaim'}
                </Button>
              </div>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
