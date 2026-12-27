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
import { Separator } from '@/components/ui/separator'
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
import { formatCurrency, formatDate } from '@/lib/format'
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
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Catat Pembayaran Invoice</SheetTitle>
          <SheetDescription>
            Pilih invoice, isi nominal, dan unggah bukti transfer bila ada.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
        >
          <div className="space-y-1">
            <Label htmlFor="payment-invoice-select">
              Pilih Invoice <span className="text-rose-600">*</span>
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
                className="w-full bg-white"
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
            <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900">
                    {selectedInvoice.project.projectCode} —{' '}
                    {selectedInvoice.project.title}
                  </span>
                  {selectedInvoice.termLabel ? (
                    <span className="mt-1 inline-flex rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                      {selectedInvoice.termLabel}
                    </span>
                  ) : null}
                </div>
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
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
              <div className="flex justify-between text-slate-500">
                <span>Jatuh tempo</span>
                <span>{formatDate(selectedInvoice.dueDate)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total tagihan</span>
                <span className="font-medium tabular-nums text-slate-900">
                  {formatCurrency(selectedInvoice.amount)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Sudah dibayar</span>
                <span className="font-medium tabular-nums text-emerald-600">
                  {formatCurrency(selectedInvoice.totalPaid)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1.5 text-slate-700">
                <span className="font-semibold">Sisa tagihan</span>
                <span className="font-bold tabular-nums text-rose-600">
                  {formatCurrency(selectedInvoice.remaining)}
                </span>
              </div>
            </div>
          ) : null}

          <div className="space-y-1">
            <Label htmlFor="payment-date">
              Tanggal Bayar <span className="text-rose-600">*</span>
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
              className="bg-white"
            />
            <FieldError id="payment-date-error" message={errors.paymentDate} />
          </div>

          <div className="space-y-1">
            <Label htmlFor="payment-method">Metode Pembayaran</Label>
            <Select
              value={method}
              onValueChange={(value) =>
                setMethod(
                  typeof value === 'string' ? value : PAYMENT_METHODS[0],
                )
              }
            >
              <SelectTrigger id="payment-method" className="w-full bg-white">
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="payment-amount">
                Nominal Pembayaran (Rp) <span className="text-rose-600">*</span>
              </Label>
              {selectedInvoice ? (
                <button
                  type="button"
                  onClick={() => {
                    setAmountPaid(selectedInvoice.remaining)
                    setErrors((prev) => ({ ...prev, amountPaid: undefined }))
                  }}
                  className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-100"
                >
                  Bayar Lunas Sisa
                </button>
              ) : null}
            </div>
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
              className="bg-white"
            />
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

          <div className="space-y-1">
            <Label htmlFor="payment-proof">Unggah Bukti Transfer</Label>
            <input
              id="payment-proof"
              type="file"
              accept="image/*,application/pdf"
              onChange={handleProofChange}
              disabled={isUploading}
              className="block w-full text-xs text-slate-500 file:mr-4 file:rounded-full file:border-0 file:bg-sky-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-sky-800 hover:file:bg-sky-100"
            />
            <FieldError id="payment-proof-error" message={errors.proofFile} />
            {proofFile ? (
              <p className="text-[11px] text-slate-500">
                {proofFile.name} siap diunggah
              </p>
            ) : (
              <p className="text-[11px] text-slate-400">
                Opsional. Format gambar atau PDF, maks. 10 MB.
              </p>
            )}
          </div>

          {selectedInvoice && statusAfter ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50/70 p-3 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                  Status Saat Ini
                </span>
                <span
                  className={cn(
                    'inline-flex w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold',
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
              <span className="text-slate-400">→</span>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                  Status Setelah Simpan
                </span>
                <span
                  className={cn(
                    'inline-flex w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    INVOICE_STATUS_BADGES[statusAfter],
                  )}
                >
                  {INVOICE_STATUS_LABELS[statusAfter]}
                </span>
              </div>
            </div>
          ) : null}

          <Separator className="mt-auto" />
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUploading || createPayment.isPending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                isUploading || createPayment.isPending || exceedsRemaining
              }
              className="bg-sky-700 hover:bg-sky-800"
            >
              {isUploading
                ? 'Mengunggah...'
                : createPayment.isPending
                  ? 'Menyimpan...'
                  : 'Simpan Pembayaran'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
