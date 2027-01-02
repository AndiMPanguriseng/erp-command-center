import { CheckCircle2, CloudUpload } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/forms/currency-input'
import { DatePresetInput } from '@/components/forms/date-preset-input'
import { FieldError } from '@/components/forms/field-error'
import { Button } from '@/components/ui/button'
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
import { useCreatePayment } from '@/hooks/use-finance'
import { getApiErrorMessage } from '@/lib/api'
import { getEffectiveInvoiceStatus } from '@/lib/finance'
import { formatCompactCurrency, formatCurrency, formatDate } from '@/lib/format'
import {
  INVOICE_STATUS_BADGES,
  INVOICE_STATUS_LABELS,
} from '@/lib/status'
import { uploadToBucket } from '@/lib/upload'
import { cn } from '@/lib/utils'
import type { InvoiceRecord } from '@/types/finance'
import type { InvoiceStatus } from '@/types/projects'

const PAYMENT_METHODS = ['Transfer Bank', 'Tunai', 'Cek / Giro']
const MAX_PROOF_SIZE_BYTES = 10 * 1024 * 1024

const PAYMENT_DATE_PRESETS = [
  { label: 'Hari ini', daysFromToday: 0 },
  { label: 'Kemarin', daysFromToday: -1 },
  { label: '-2 hr', daysFromToday: -2 },
  { label: '-7 hr', daysFromToday: -7 },
]

interface PaymentFormErrors {
  invoiceId?: string
  paymentDate?: string
  amountPaid?: string
  proofFile?: string
}

function todayInputValue(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export function PaymentFormSheet({
  open,
  onOpenChange,
  invoices,
  initialInvoiceId = null,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoices: InvoiceRecord[]
  initialInvoiceId?: string | null
}) {
  const openInvoices = invoices.filter(
    (invoice) => invoice.status !== 'PAID' && invoice.remaining > 0,
  )

  const [invoiceId, setInvoiceId] = useState('')
  const [paymentDate, setPaymentDate] = useState(todayInputValue)
  const [method, setMethod] = useState(PAYMENT_METHODS[0])
  const [amountPaid, setAmountPaid] = useState<number | null>(null)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [errors, setErrors] = useState<PaymentFormErrors>({})
  const createPayment = useCreatePayment()

  useEffect(() => {
    if (!open) {
      return
    }
    const targetId =
      initialInvoiceId &&
      openInvoices.some((invoice) => invoice.id === initialInvoiceId)
        ? initialInvoiceId
        : ''
    const target = openInvoices.find((invoice) => invoice.id === targetId)
    setInvoiceId(target ? target.id : '')
    setAmountPaid(target ? target.remaining : null)
    setPaymentDate(todayInputValue())
    setMethod(PAYMENT_METHODS[0])
    setProofFile(null)
    setIsUploading(false)
    setErrors({})
  }, [open, initialInvoiceId])

  const selectedInvoice =
    openInvoices.find((invoice) => invoice.id === invoiceId) ?? null
  const safeAmount =
    amountPaid !== null && Number.isFinite(amountPaid) && amountPaid > 0
      ? amountPaid
      : 0
  const totalAfter = (selectedInvoice?.totalPaid ?? 0) + safeAmount
  const statusAfter: InvoiceStatus | null = selectedInvoice
    ? totalAfter >= selectedInvoice.amount
      ? 'PAID'
      : totalAfter > 0
        ? 'PARTIAL'
        : getEffectiveInvoiceStatus(selectedInvoice)
    : null
  const exceedsRemaining = selectedInvoice
    ? safeAmount > selectedInvoice.remaining
    : false

  const handleSelectInvoice = (nextId: string) => {
    setInvoiceId(nextId)
    const next = openInvoices.find((invoice) => invoice.id === nextId)
    setAmountPaid(next ? next.remaining : null)
    setErrors((prev) => ({
      ...prev,
      invoiceId: undefined,
      amountPaid: undefined,
    }))
  }

  const handleProofChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    if (file && file.size > MAX_PROOF_SIZE_BYTES) {
      setProofFile(null)
      setErrors((prev) => ({
        ...prev,
        proofFile: 'Ukuran file bukti transfer maksimal 10 MB.',
      }))
      return
    }
    setProofFile(file)
    setErrors((prev) => ({ ...prev, proofFile: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: PaymentFormErrors = {}
    if (!selectedInvoice) {
      nextErrors.invoiceId = 'Invoice yang dibayar wajib dipilih.'
    }
    if (!paymentDate) {
      nextErrors.paymentDate = 'Tanggal pembayaran wajib diisi.'
    }
    if (amountPaid === null || !Number.isFinite(amountPaid) || amountPaid <= 0) {
      nextErrors.amountPaid = 'Nominal pembayaran harus lebih dari Rp 0.'
    } else if (selectedInvoice && amountPaid > selectedInvoice.remaining) {
      nextErrors.amountPaid = `Nominal melebihi sisa tagihan (${formatCurrency(selectedInvoice.remaining)}).`
    }
    if (proofFile && proofFile.size > MAX_PROOF_SIZE_BYTES) {
      nextErrors.proofFile = 'Ukuran file bukti transfer maksimal 10 MB.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    if (!selectedInvoice || isUploading || createPayment.isPending) {
      return
    }

    setErrors({})

    let proofUrl: string | undefined
    if (proofFile) {
      setIsUploading(true)
      try {
        proofUrl = await uploadToBucket('receipts', proofFile)
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Gagal mengunggah bukti transfer',
        )
        setIsUploading(false)
        return
      }
      setIsUploading(false)
    }

    try {
      await createPayment.mutateAsync({
        invoiceId: selectedInvoice.id,
        amountPaid: safeAmount,
        paymentDate: paymentDate || undefined,
        method: method.trim(),
        proofUrl,
      })
      toast.success(
        `Pembayaran invoice ${selectedInvoice.invoiceNumber} berhasil dicatat`,
      )
      onOpenChange(false)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Gagal mencatat pembayaran'))
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[460px] sm:rounded-l-3xl">
        <SheetHeader className="pb-2">
          <SheetTitle className="text-lg font-extrabold text-ink-primary">
            Catat Pembayaran Masuk
          </SheetTitle>
          <SheetDescription className="text-xs">
            {selectedInvoice ? (
              <span className="font-mono font-bold text-brand-cyan">
                {selectedInvoice.invoiceNumber} •{' '}
                {selectedInvoice.project.client.companyName}
              </span>
            ) : (
              'Pilih invoice, isi nominal, dan unggah bukti transfer bila ada.'
            )}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5"
        >
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-invoice-select"
              className="text-xs font-bold text-ink-secondary"
            >
              Pilih Invoice <span className="text-sem-danger">*</span>
            </Label>
            <Select
              items={Object.fromEntries(
                openInvoices.map((invoice) => [
                  invoice.id,
                  `${invoice.invoiceNumber} — ${invoice.project.client.companyName}`,
                ]),
              )}
              value={invoiceId || null}
              onValueChange={(value) =>
                handleSelectInvoice(typeof value === 'string' ? value : '')
              }
            >
              <SelectTrigger
                id="payment-invoice-select"
                aria-invalid={Boolean(errors.invoiceId)}
                aria-describedby={
                  errors.invoiceId ? 'payment-invoice-error' : undefined
                }
                className="h-10 w-full rounded-2xl bg-white"
              >
                <SelectValue
                  placeholder={
                    openInvoices.length === 0
                      ? 'Tidak ada invoice terbuka'
                      : 'Pilih invoice...'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {openInvoices.map((invoice) => (
                  <SelectItem key={invoice.id} value={invoice.id}>
                    {invoice.invoiceNumber} —{' '}
                    {invoice.project.client.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="payment-invoice-error" message={errors.invoiceId} />
          </div>

          {selectedInvoice ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink-primary">
                    <span className="font-mono text-brand-cyan">
                      {selectedInvoice.project.projectCode}
                    </span>{' '}
                    — {selectedInvoice.project.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {selectedInvoice.termLabel ? (
                      <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                        {selectedInvoice.termLabel}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-ink-muted">
                      Jatuh tempo {formatDate(selectedInvoice.dueDate)}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                    INVOICE_STATUS_BADGES[
                      getEffectiveInvoiceStatus(selectedInvoice)
                    ],
                  )}
                >
                  {
                    INVOICE_STATUS_LABELS[
                      getEffectiveInvoiceStatus(selectedInvoice)
                    ]
                  }
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3">
                <div>
                  <p className="text-[10px] font-semibold text-ink-muted">
                    Total Tagihan
                  </p>
                  <p
                    className="mt-0.5 font-mono font-bold text-ink-primary tabular-nums"
                    title={formatCurrency(selectedInvoice.amount)}
                  >
                    {formatCompactCurrency(selectedInvoice.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-ink-muted">
                    Sudah Dibayar
                  </p>
                  <p
                    className="mt-0.5 font-mono font-bold text-sem-success tabular-nums"
                    title={formatCurrency(selectedInvoice.totalPaid)}
                  >
                    {formatCompactCurrency(selectedInvoice.totalPaid)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-ink-muted">
                    Sisa Tagihan
                  </p>
                  <p
                    className="mt-0.5 font-mono font-extrabold text-brand-cyan tabular-nums"
                    title={formatCurrency(selectedInvoice.remaining)}
                  >
                    {formatCompactCurrency(selectedInvoice.remaining)}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label
              htmlFor="payment-amount"
              className="text-xs font-bold text-ink-secondary"
            >
              Nominal Pembayaran (Rp) <span className="text-sem-danger">*</span>
            </Label>
            <CurrencyInput
              id="payment-amount"
              value={amountPaid}
              disabled={!selectedInvoice}
              invalid={Boolean(errors.amountPaid || exceedsRemaining)}
              describedBy={
                errors.amountPaid || exceedsRemaining
                  ? 'payment-amount-error'
                  : undefined
              }
              onValueChange={(nextValue) => {
                setAmountPaid(nextValue)
                setErrors((prev) => ({ ...prev, amountPaid: undefined }))
              }}
              className="h-11 rounded-2xl bg-white font-mono text-sm font-extrabold"
            />
            {selectedInvoice ? (
              <button
                type="button"
                onClick={() => {
                  setAmountPaid(selectedInvoice.remaining)
                  setErrors((prev) => ({ ...prev, amountPaid: undefined }))
                }}
                className="inline-flex rounded-full bg-sky-100 px-3 py-1 font-mono text-[11px] font-bold text-sky-900 transition-colors hover:bg-sky-200"
              >
                Bayar Lunas Sisa ({formatCurrency(selectedInvoice.remaining)})
              </button>
            ) : null}
            <FieldError
              id="payment-amount-error"
              message={
                errors.amountPaid ??
                (exceedsRemaining
                  ? `Nominal melebihi sisa tagihan (${formatCurrency(selectedInvoice?.remaining ?? 0)}).`
                  : null)
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="payment-date"
                className="text-xs font-bold text-ink-secondary"
              >
                Tanggal Pembayaran <span className="text-sem-danger">*</span>
              </Label>
              <DatePresetInput
                id="payment-date"
                value={paymentDate}
                presets={PAYMENT_DATE_PRESETS}
                invalid={Boolean(errors.paymentDate)}
                describedBy={
                  errors.paymentDate ? 'payment-date-error' : undefined
                }
                onChange={(nextDate) => {
                  setPaymentDate(nextDate)
                  setErrors((prev) => ({ ...prev, paymentDate: undefined }))
                }}
                className="rounded-2xl bg-white"
              />
              <FieldError
                id="payment-date-error"
                message={errors.paymentDate}
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="payment-method"
                className="text-xs font-bold text-ink-secondary"
              >
                Metode Pembayaran
              </Label>
              <Select
                value={method}
                onValueChange={(value) =>
                  setMethod(
                    typeof value === 'string' ? value : PAYMENT_METHODS[0],
                  )
                }
              >
                <SelectTrigger
                  id="payment-method"
                  className="h-10 w-full rounded-2xl bg-white text-xs font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="payment-proof"
              className="text-xs font-bold text-ink-secondary"
            >
              Unggah Bukti Transfer
            </Label>
            <label
              htmlFor="payment-proof"
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed p-4 text-center transition-colors',
                proofFile
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-sky-300 bg-sky-50/60 hover:bg-sky-50',
                isUploading && 'pointer-events-none opacity-60',
              )}
            >
              {proofFile ? (
                <>
                  <CheckCircle2 className="size-5 text-sem-success" />
                  <p className="max-w-full truncate text-xs font-bold text-emerald-900">
                    {proofFile.name}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Siap diunggah • Klik untuk ganti file
                  </p>
                </>
              ) : (
                <>
                  <CloudUpload className="size-6 text-brand-cyan" />
                  <p className="text-xs font-bold text-sky-900">
                    Unggah Bukti Transfer (JPG/PNG/PDF)
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Opsional • Maksimal 10 MB
                  </p>
                </>
              )}
              <input
                id="payment-proof"
                type="file"
                accept="image/*,application/pdf"
                onChange={handleProofChange}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
            <FieldError id="payment-proof-error" message={errors.proofFile} />
          </div>

          {selectedInvoice && statusAfter ? (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200/80 bg-sky-50/75 p-3.5 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold tracking-wide text-sky-800 uppercase">
                  Status Saat Ini
                </span>
                <span
                  className={cn(
                    'inline-flex w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                    INVOICE_STATUS_BADGES[
                      getEffectiveInvoiceStatus(selectedInvoice)
                    ],
                  )}
                >
                  {
                    INVOICE_STATUS_LABELS[
                      getEffectiveInvoiceStatus(selectedInvoice)
                    ]
                  }
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-brand-cyan">
                →
              </span>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-bold tracking-wide text-sky-800 uppercase">
                  Status Setelah Simpan
                </span>
                <span
                  className={cn(
                    'inline-flex w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-bold',
                    INVOICE_STATUS_BADGES[statusAfter],
                  )}
                >
                  {INVOICE_STATUS_LABELS[statusAfter]}
                </span>
              </div>
            </div>
          ) : null}

          <div className="mt-auto flex items-center gap-2.5 border-t border-slate-200/70 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUploading || createPayment.isPending}
              className="h-11 px-5"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                isUploading || createPayment.isPending || exceedsRemaining
              }
              className="h-11 flex-1 text-xs font-bold"
            >
              {isUploading
                ? 'Mengunggah...'
                : createPayment.isPending
                  ? 'Menyimpan...'
                  : 'Simpan & Verifikasi Pembayaran'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
