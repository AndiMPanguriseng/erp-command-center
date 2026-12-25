import {
  Calculator,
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
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
import { formatCurrency, formatDate } from '@/lib/format'
import {
  EXPENSE_STATUS_BADGES,
  EXPENSE_STATUS_LABELS,
} from '@/lib/status'
import { isStoragePath } from '@/lib/storage-path'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'

export function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: expenses, isPending, refetch } = useExpenses()
  const { data: tasks } = useFieldTasks()
  const [openClaim, setOpenClaim] = useState(false)
  const [projectId, setProjectId] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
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

  const parsedAmount = Number(amount)
  const isAmountValid = Number.isFinite(parsedAmount) && parsedAmount > 0

  const handleClaimOpenChange = (nextOpen: boolean) => {
    setOpenClaim(nextOpen)
    if (!nextOpen) {
      setProjectId('')
      setReceipt(null)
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

    const trimmedCategory = category.trim()
    const trimmedDescription = description.trim()

    if (!activeProjectId || !trimmedCategory || !trimmedDescription) {
      toast.error('Lengkapi proyek, kategori, dan deskripsi klaim')
      return
    }

    if (!isAmountValid) {
      toast.error('Nominal biaya harus lebih besar dari Rp 0')
      return
    }

    if (!receipt) {
      toast.error('Foto struk wajib diunggah sebagai bukti klaim')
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
      setIsUploading(false)
      return
    }
    setIsUploading(false)

    try {
      await createExpense.mutateAsync({
        projectId: activeProjectId,
        category: trimmedCategory,
        description: trimmedDescription,
        amount: parsedAmount,
        receiptUrl,
      })
      toast.success('Klaim biaya berhasil diajukan')
      setOpenClaim(false)
      setProjectId('')
      setCategory('')
      setDescription('')
      setAmount('')
      setReceipt(null)
      clearProjectIdParam()
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mengajukan klaim biaya'))
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        <p className="mt-2 text-sm text-slate-500">Memuat klaim biaya...</p>
      </div>
    )
  }

  const pendingCount =
    expenses?.filter((item) => item.status === 'PENDING').length ?? 0
  const approvedCount =
    expenses?.filter((item) => item.status === 'APPROVED').length ?? 0
  const rejectedCount =
    expenses?.filter((item) => item.status === 'REJECTED').length ?? 0

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Klaim Biaya</h1>
          <p className="text-xs text-slate-500">
            Ajukan klaim biaya lapangan dengan foto struk pendukung.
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
        onClick={() => setOpenClaim(true)}
        className="h-11 min-h-11 w-full bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        <Plus className="mr-1.5 h-4 w-4" />
        Ajukan Klaim Biaya Baru
      </Button>

      <div className="grid grid-cols-3 gap-2.5">
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <Calculator className="h-4 w-4 text-amber-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {pendingCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Menunggu
            </span>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <ReceiptText className="h-4 w-4 text-emerald-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {approvedCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Disetujui
            </span>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center justify-center p-3 text-center">
            <FileText className="h-4 w-4 text-rose-600" />
            <span className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {rejectedCount}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Ditolak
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
          {expenses.map((expense) => (
            <Card key={expense.id} className="border-slate-200 bg-white">
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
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

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {expense.category}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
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
                      className="min-h-9 bg-white px-3"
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
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      Lihat Struk
                    </Button>
                  ) : (
                    <span className="text-xs text-slate-400">Tanpa struk</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={isClaimOpen} onOpenChange={handleClaimOpenChange}>
        <SheetContent
          side="bottom"
          className="mx-auto flex max-h-[92dvh] w-full max-w-md flex-col gap-0 overflow-hidden rounded-t-2xl bg-white p-0"
        >
          <SheetHeader className="shrink-0 border-b border-slate-100 px-4 pt-4 pb-3 pr-12">
            <SheetTitle className="text-base font-semibold text-slate-900">
              Ajukan Klaim Biaya
            </SheetTitle>
            <SheetDescription className="text-xs text-slate-500">
              Isi detail pengeluaran lapangan dan unggah foto struk sebagai
              bukti.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmitClaim}
            className="flex min-h-0 flex-1 flex-col"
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
                  <SelectTrigger className="h-11 min-h-11 w-full bg-white data-[size=default]:h-11">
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
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="expense-category"
                  className="text-sm font-medium text-slate-900"
                >
                  Kategori Biaya <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="expense-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isBusy}
                  placeholder="Contoh: Transport, Akomodasi, Alat"
                  className="h-11 bg-white"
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
                  placeholder="Jelaskan kebutuhan biaya ini..."
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="expense-amount"
                  className="text-sm font-medium text-slate-900"
                >
                  Jumlah (Rp) <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="expense-amount"
                  type="number"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isBusy}
                  min="1"
                  placeholder="0"
                  className="h-11 bg-white tabular-nums"
                />
              </div>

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
                  disabled={
                    isBusy ||
                    !activeProjectId ||
                    !category.trim() ||
                    !description.trim() ||
                    !isAmountValid ||
                    !receipt
                  }
                  className="h-12 min-h-12 flex-1 bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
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
