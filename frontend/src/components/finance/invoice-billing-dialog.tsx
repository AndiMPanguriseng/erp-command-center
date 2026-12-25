import { Check, Copy, Mail, Phone, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { InvoiceA4 } from '@/components/print/invoice-a4'
import { PrintDocumentDialog } from '@/components/print/print-document-dialog'
import { Button } from '@/components/ui/button'
import { buildInvoiceBillingMessage } from '@/lib/finance'
import { formatCurrency } from '@/lib/format'
import type { InvoiceRecord } from '@/types/finance'

export function InvoiceBillingDialog({
  invoice,
  onOpenChange,
}: {
  invoice: InvoiceRecord | null
  onOpenChange: (open: boolean) => void
}) {
  const [copiedKey, setCopiedKey] = useState<'message' | 'phone' | 'email' | null>(
    null,
  )

  useEffect(() => {
    if (!copiedKey) {
      return
    }
    const timer = window.setTimeout(() => setCopiedKey(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copiedKey])

  const copyText = async (
    text: string,
    key: 'message' | 'phone' | 'email',
    successMessage: string,
  ) => {
    if (!navigator.clipboard?.writeText) {
      toast.error('Clipboard tidak tersedia pada browser ini')
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      toast.success(successMessage)
    } catch {
      toast.error('Gagal menyalin ke clipboard')
    }
  }

  const client = invoice?.project.client
  const clientPhone = client?.phone ?? null
  const clientEmail = client?.email ?? null

  const topContent = invoice ? (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
          <User className="size-3.5 text-slate-400" />
          PIC: {client?.contactPerson}
        </span>

        {clientPhone ? (
          <button
            type="button"
            onClick={() =>
              copyText(
                clientPhone,
                'phone',
                'Nomor telepon klien disalin',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600"
            title="Salin nomor telepon"
          >
            <Phone className="size-3 text-slate-400" />
            <span>{clientPhone}</span>
            {copiedKey === 'phone' ? (
              <Check className="size-3 text-emerald-600" />
            ) : (
              <Copy className="size-3 text-slate-400" />
            )}
          </button>
        ) : null}

        {clientEmail ? (
          <button
            type="button"
            onClick={() =>
              copyText(
                clientEmail,
                'email',
                'Email klien disalin',
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600"
            title="Salin email klien"
          >
            <Mail className="size-3 text-slate-400" />
            <span>{clientEmail}</span>
            {copiedKey === 'email' ? (
              <Check className="size-3 text-emerald-600" />
            ) : (
              <Copy className="size-3 text-slate-400" />
            )}
          </button>
        ) : null}
      </div>

      <div className="flex items-center gap-2 border-t border-slate-200 pt-1.5 sm:border-t-0 sm:pt-0">
        <span className="text-slate-500">Sisa tagihan:</span>
        <span
          className={
            invoice.remaining > 0
              ? 'text-sm font-bold tabular-nums text-rose-600'
              : 'text-sm font-bold tabular-nums text-emerald-600'
          }
        >
          {formatCurrency(invoice.remaining)}
        </span>
      </div>
    </div>
  ) : null

  const extraFooterActions =
    invoice && invoice.remaining > 0 ? (
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          copyText(
            buildInvoiceBillingMessage(invoice),
            'message',
            'Pesan penagihan berhasil disalin ke clipboard',
          )
        }
        className="gap-2 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100"
      >
        {copiedKey === 'message' ? (
          <Check className="size-4 text-emerald-600" />
        ) : (
          <Copy className="size-4" />
        )}
        {copiedKey === 'message' ? 'Pesan Disalin' : 'Salin Pesan Penagihan'}
      </Button>
    ) : null

  return (
    <PrintDocumentDialog
      open={Boolean(invoice)}
      onOpenChange={onOpenChange}
      title={
        invoice && invoice.remaining > 0
          ? 'Pratinjau & Penagihan Invoice (A4)'
          : 'Pratinjau Cetak Invoice (A4)'
      }
      documentCode={
        invoice
          ? `${invoice.invoiceNumber} • ${invoice.project.client.companyName}`
          : ''
      }
      topContent={topContent}
      extraFooterActions={extraFooterActions}
    >
      {invoice ? <InvoiceA4 invoice={invoice} /> : null}
    </PrintDocumentDialog>
  )
}
