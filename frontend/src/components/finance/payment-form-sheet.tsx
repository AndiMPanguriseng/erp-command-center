import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
  const [amountPaid, setAmountPaid] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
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
    setAmountPaid(target ? String(target.remaining) : '')
    setPaymentDate(todayInputValue())
    setMethod(PAYMENT_METHODS[0])
    setProofFile(null)
    setIsUploading(false)
  }, [open, initialInvoiceId])

  const selectedInvoice =
    openInvoices.find((invoice) => invoice.id === invoiceId) ?? null
  const amountValue = Number(amountPaid)
  const safeAmount =
    Number.isFinite(amountValue) && amountValue > 0 ? amountValue : 0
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
  const canSubmit =
    Boolean(selectedInvoice) &&
    safeAmount > 0 &&
    !exceedsRemaining &&
    method.trim().length > 0 &&
    !isUploading &&
    !createPayment.isPending

  const handleSelectInvoice = (nextId: string) => {
    setInvoiceId(nextId)
    const next = openInvoices.find((invoice) => invoice.id === nextId)
    setAmountPaid(next ? String(next.remaining) : '')
  }

  const handleProofChange = (event: ChangeEvent<HTMLInputElement>) => {
    setProofFile(event.target.files?.[0] ?? null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedInvoice || !canSubmit) {
      return
    }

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
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
        >
          <div className="space-y-1">
            <Label>Pilih Invoice</Label>
            <Select
              value={invoiceId || null}
              onValueChange={(value) =>
                handleSelectInvoice(typeof value === 'string' ? value : '')
              }
            >
              <SelectTrigger className="w-full bg-white">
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
                    {invoice.invoiceNumber} — {invoice.project.client.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedInvoice ? (
            <div className="flex flex-col gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  {selectedInvoice.project.projectCode} —{' '}
                  {selectedInvoice.project.title}
                </span>
                <span
                  className={cn(
                    'inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                    INVOICE_STATUS_BADGES[
                      getEffectiveInvoiceStatus(selectedInvoice)
                    ],
                  )}
                >
                  {INVOICE_STATUS_LABELS[
                    getEffectiveInvoiceStatus(selectedInvoice)
                  ]}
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Tanggal Bayar</Label>
              <Input
                type="date"
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
                className="bg-white"
              />
            </div>
            <div className="space-y-1">
              <Label>Metode Pembayaran</Label>
              <Select
                value={method}
                onValueChange={(value) =>
                  setMethod(typeof value === 'string' ? value : PAYMENT_METHODS[0])
                }
              >
                <SelectTrigger className="w-full bg-white">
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

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <Label>Nominal Pembayaran (Rp)</Label>
              {selectedInvoice ? (
                <button
                  type="button"
                  onClick={() => setAmountPaid(String(selectedInvoice.remaining))}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  Isi sisa tagihan
                </button>
              ) : null}
            </div>
            <Input
              type="number"
              min="0"
              value={amountPaid}
              onChange={(event) => setAmountPaid(event.target.value)}
              placeholder="0"
              disabled={!selectedInvoice}
              className="bg-white"
            />
            {exceedsRemaining ? (
              <p className="text-[11px] font-semibold text-rose-600">
                Nominal melebihi sisa tagihan (
                {formatCurrency(selectedInvoice?.remaining ?? 0)}).
              </p>
            ) : null}
          </div>

          <div className="space-y-1">
            <Label>Unggah Bukti Transfer</Label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleProofChange}
              disabled={isUploading}
              className="block w-full text-xs text-slate-500 file:mr-4 file:rounded-full file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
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
            <div className="flex items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-semibold tracking-wide text-indigo-500 uppercase">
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
                  {INVOICE_STATUS_LABELS[
                    getEffectiveInvoiceStatus(selectedInvoice)
                  ]}
                </span>
              </div>
              <span className="text-slate-400">→</span>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-semibold tracking-wide text-indigo-500 uppercase">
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
              disabled={!canSubmit}
              className="bg-indigo-600 hover:bg-indigo-700"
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
